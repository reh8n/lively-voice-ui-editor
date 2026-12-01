// Lively updates itself from the public GitHub releases of reh8n/lively-voice-ui-editor.
// On launch (and every few hours) it asks GitHub for the latest release; when that is newer,
// it offers to update. Updating downloads the release's mac .zip, checks it against the
// sha256 GitHub publishes for the asset, unpacks it, and swaps the app bundle in place once
// Lively has quit, then reopens it. If the app can't be replaced where it is (e.g. it is
// running from the DMG), the release page opens instead.

const { app, dialog, net, shell, BrowserWindow } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const crypto = require('node:crypto');
const { execFile, spawn } = require('node:child_process');

const REPO = 'reh8n/lively-voice-ui-editor';
const LATEST = `https://api.github.com/repos/${REPO}/releases/latest`;
const EVERY = 6 * 60 * 60 * 1000;
const stateFile = () => path.join(app.getPath('userData'), 'update.json');

const readState = () => { try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch { return {}; } };
const writeState = (s) => { try { fs.writeFileSync(stateFile(), JSON.stringify(s, null, 2)); } catch { /* not fatal */ } };

// "0.10.1" > "0.9.3"; pre-release suffixes count as older than the plain version
function newer(a, b) {
  const parse = (v) => String(v).replace(/^v/, '').split('-')[0].split('.').map((n) => parseInt(n, 10) || 0);
  const [x, y] = [parse(a), parse(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  }
  return false;
}

async function latestRelease() {
  const res = await net.fetch(LATEST, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'Lively-updater' } });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return res.json();
}

// The mac zip for this machine's architecture
function zipAsset(release) {
  const zips = (release.assets || []).filter((a) => /\.zip$/i.test(a.name) && /mac|darwin/i.test(a.name));
  return zips.find((a) => a.name.includes(process.arch)) || (process.arch === 'arm64' ? null : zips.find((a) => !/arm64/.test(a.name))) || null;
}

// /Applications/Lively.app when running from /Applications/Lively.app/Contents/MacOS/Lively
const bundlePath = () => path.resolve(path.dirname(process.execPath), '..', '..');

function canReplace(bundle) {
  if (!bundle.endsWith('.app') || bundle.startsWith('/Volumes/')) return false;
  try { fs.accessSync(path.dirname(bundle), fs.constants.W_OK); fs.accessSync(bundle, fs.constants.W_OK); return true; } catch { return false; }
}

const run = (cmd, args) => new Promise((resolve, reject) => execFile(cmd, args, (err, stdout, stderr) => (err ? reject(new Error(stderr || err.message)) : resolve(stdout))));

function progress(fraction) {
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.setProgressBar(fraction);
}

async function download(asset, file) {
  const res = await net.fetch(asset.browser_download_url, { headers: { 'user-agent': 'Lively-updater' } });
  if (!res.ok || !res.body) throw new Error(`Download failed (${res.status})`);
  const total = Number(res.headers.get('content-length')) || asset.size || 0;
  const out = fs.createWriteStream(file);
  const hash = crypto.createHash('sha256');
  let got = 0;
  for await (const chunk of res.body) {
    hash.update(chunk);
    got += chunk.length;
    if (!out.write(chunk)) await new Promise((r) => out.once('drain', r));
    if (total) progress(Math.min(1, got / total));
  }
  await new Promise((resolve, reject) => out.end((err) => (err ? reject(err) : resolve())));
  progress(-1);
  // GitHub publishes each asset's sha256; a mismatch means a broken or tampered download
  const want = /^sha256:([a-f0-9]{64})$/i.exec(asset.digest || '');
  if (want && want[1].toLowerCase() !== hash.digest('hex')) throw new Error('The download didn\'t match its checksum — try again later.');
}

async function install(release) {
  const asset = zipAsset(release);
  const bundle = bundlePath();
  if (!asset || !canReplace(bundle)) {
    await dialog.showMessageBox({
      type: 'info',
      message: `Lively ${release.tag_name.replace(/^v/, '')} is ready to download`,
      detail: !asset
        ? 'This release has no automatic-update file for this Mac, so the release page will open. Download the .dmg there and drag Lively into Applications.'
        : 'Lively can only update itself from the Applications folder. The release page will open: drag the new Lively into Applications (and run it from there next time).',
      buttons: ['Open release page'],
    });
    shell.openExternal(release.html_url);
    return;
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lively-update-'));
  const zip = path.join(dir, asset.name);
  const unpacked = path.join(dir, 'app');
  try {
    await download(asset, zip);
    await run('/usr/bin/ditto', ['-x', '-k', zip, unpacked]);
    const name = fs.readdirSync(unpacked).find((f) => f.endsWith('.app'));
    if (!name) throw new Error('The update didn\'t contain an app.');
    const fresh = path.join(unpacked, name);
    // Swap the bundle once this process has exited, then reopen. If the move fails, put the old one back.
    const script = path.join(dir, 'swap.sh');
    fs.writeFileSync(script, `#!/bin/sh
APP=${JSON.stringify(bundle)}
NEW=${JSON.stringify(fresh)}
while kill -0 ${process.pid} 2>/dev/null; do sleep 0.3; done
rm -rf "$APP.old"
if mv "$APP" "$APP.old" && mv "$NEW" "$APP"; then
  rm -rf "$APP.old"
else
  [ -d "$APP.old" ] && [ ! -d "$APP" ] && mv "$APP.old" "$APP"
fi
xattr -dr com.apple.quarantine "$APP" 2>/dev/null
open "$APP"
rm -rf ${JSON.stringify(dir)}
`, { mode: 0o755 });
    spawn('/bin/sh', [script], { detached: true, stdio: 'ignore' }).unref();
    app.isQuitting = true;
    app.quit();
  } catch (error) {
    progress(-1);
    fs.rmSync(dir, { recursive: true, force: true });
    const { response } = await dialog.showMessageBox({ type: 'warning', message: 'Lively couldn\'t update itself', detail: error.message, buttons: ['Open release page', 'Close'], defaultId: 0, cancelId: 1 });
    if (response === 0) shell.openExternal(release.html_url);
  }
}

let checking = false;
async function check({ manual = false } = {}) {
  if (checking) return;
  if (!app.isPackaged && !process.env.LIVELY_UPDATE_TEST) {
    if (manual) dialog.showMessageBox({ type: 'info', message: 'Updates work in the installed app', detail: 'This copy runs from source; pull the repository to update it.' });
    return;
  }
  checking = true;
  try {
    const release = await latestRelease();
    const version = String(release.tag_name || '').replace(/^v/, '');
    const state = readState();
    if (!version || release.draft || release.prerelease || !newer(version, app.getVersion())) {
      if (manual) dialog.showMessageBox({ type: 'info', message: 'Lively is up to date', detail: `You have the latest version, ${app.getVersion()}.` });
      return;
    }
    if (!manual && state.skipped === version) return;
    const notes = String(release.body || '').replace(/\r/g, '').trim();
    // LIVELY_UPDATE_TEST=auto answers "Update and restart" by itself (for testing the swap)
    const { response } = process.env.LIVELY_UPDATE_TEST === 'auto' ? { response: 0 } : await dialog.showMessageBox({
      type: 'info',
      message: `Lively ${version} is available`,
      detail: `You have ${app.getVersion()}.${notes ? `\n\n${notes.length > 900 ? `${notes.slice(0, 900)}…` : notes}` : ''}`,
      buttons: ['Update and restart', 'Later', 'Skip this version'],
      defaultId: 0,
      cancelId: 1,
    });
    if (response === 2) writeState({ ...state, skipped: version });
    if (response === 0) await install(release);
  } catch (error) {
    if (manual) dialog.showMessageBox({ type: 'warning', message: 'Couldn\'t check for updates', detail: error.message });
    else console.warn('[update]', error.message);
  } finally {
    checking = false;
  }
}

function start() {
  setTimeout(() => check(), process.env.LIVELY_UPDATE_TEST ? 1500 : 8000);
  setInterval(() => check(), EVERY).unref?.();
}

module.exports = { start, check, newer };
