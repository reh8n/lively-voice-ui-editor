// Lively desktop app: runs the Lively server in a utility process and opens the
// Library (/hub/). "Live build" in the Library opens the voice builder (/new.html).
// Updates itself from the public GitHub releases (see updater.cjs).

const { app, BrowserWindow, Menu, shell, session, systemPreferences, utilityProcess, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const updater = require('./updater.cjs');

const ROOT = path.join(__dirname, '..');
let server = null;
let origin = null;
let main = null;

function startServer() {
  return new Promise((resolve, reject) => {
    server = utilityProcess.fork(path.join(ROOT, 'server.js'), [path.join(ROOT, 'demo'), '--port', '0'], {
      cwd: app.getPath('userData'),
      env: { ...process.env, LIVELY_STATE_DIR: path.join(app.getPath('userData'), 'state') },
      stdio: 'pipe',
    });
    server.stdout?.on('data', (d) => process.stdout.write(`[server] ${d}`));
    server.stderr?.on('data', (d) => process.stderr.write(`[server] ${d}`));
    const timer = setTimeout(() => reject(new Error('The Lively server did not start within 15 seconds.')), 15000);
    server.on('message', (m) => {
      if (m && m.ready) { clearTimeout(timer); resolve(`http://127.0.0.1:${m.port}`); }
    });
    server.on('exit', (code) => {
      clearTimeout(timer);
      if (!app.isQuitting) reject(new Error(`The Lively server stopped (exit code ${code}).`));
    });
  });
}

// Sites of the curated external libraries (lively/components/external.json) open inside the app,
// in their own window with a way back to the Library; any other link goes to the default browser
const SITE_HOSTS = (() => {
  const hosts = new Set(['github.com']);
  try {
    for (const l of JSON.parse(fs.readFileSync(path.join(ROOT, 'lively', 'components', 'external.json'), 'utf8')).libraries) {
      for (const u of [l.site, l.repo]) try { hosts.add(new URL(u).hostname); } catch { /* skip */ }
    }
  } catch { /* no catalog: only GitHub */ }
  return hosts;
})();
const isSite = (url) => { try { const h = new URL(url).hostname; return /^https:$/.test(new URL(url).protocol) && [...SITE_HOSTS].some((s) => h === s || h.endsWith(`.${s}`)); } catch { return false; } };

const isLibrary = (url) => { try { return /^\/hub\b/.test(new URL(url).pathname); } catch { return false; } };

// Outside the Library (including design previews), add a draggable strip with a way home, clear of the traffic lights
const BACK_BAR = `(() => {
  if (document.getElementById('lively-app-bar')) return;
  const bar = document.createElement('div');
  bar.id = 'lively-app-bar';
  bar.innerHTML = '<a href="/hub/#/">&#8592; Home</a>';
  const s = bar.style;
  Object.assign(s, { position: 'fixed', top: '0', left: '0', right: '0', height: '30px', zIndex: '2147483646', webkitAppRegion: 'drag', pointerEvents: 'none' });
  const a = bar.firstChild;
  Object.assign(a.style, { position: 'absolute', top: '5px', left: '84px', pointerEvents: 'auto', webkitAppRegion: 'no-drag',
    font: '600 12px/20px ui-sans-serif, system-ui, -apple-system, sans-serif', color: '#fff', textDecoration: 'none',
    background: 'rgba(20,20,30,.72)', backdropFilter: 'blur(10px)', padding: '0 10px', borderRadius: '7px',
    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.14)' });
  document.documentElement.append(bar);
})();`;

// Same strip for external library sites, linking back by absolute URL
const SITE_BAR = () => BACK_BAR.replace('href="/hub/#/">&#8592; Home', `href="${origin}/hub/#/external">&#8592; Lively`);

function createSiteWindow(url) {
  const win = new BrowserWindow({
    width: 1360, height: 900, minWidth: 700, minHeight: 500, title: 'Lively',
    backgroundColor: '#09090d', titleBarStyle: 'hiddenInset', trafficLightPosition: { x: 16, y: 18 }, show: false,
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  win.once('ready-to-show', () => win.show());
  win.webContents.on('did-finish-load', () => { win.webContents.executeJavaScript(SITE_BAR()).catch(() => {}); });
  win.webContents.setWindowOpenHandler(({ url: next }) => {
    if (next.startsWith(origin)) createWindow(next);
    else if (isSite(next)) win.loadURL(next);
    else if (/^https?:/.test(next)) shell.openExternal(next);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, next) => {
    if (next.startsWith(origin)) { e.preventDefault(); (main && !main.isDestroyed() ? main : createWindow()).loadURL(next); win.close(); return; }
    if (!isSite(next)) { e.preventDefault(); if (/^https?:/.test(next)) shell.openExternal(next); }
  });
  win.loadURL(url);
  return win;
}

function createWindow(url = `${origin}/hub/`) {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 900,
    minHeight: 600,
    title: 'Lively',
    backgroundColor: '#09090d',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 18 },
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  win.once('ready-to-show', () => win.show());
  win.webContents.on('did-finish-load', () => {
    if (!isLibrary(win.webContents.getURL())) win.webContents.executeJavaScript(BACK_BAR).catch(() => {});
  });
  // Our own pages open in a new Lively window; anything else goes to the default browser
  win.webContents.setWindowOpenHandler(({ url: next }) => {
    if (next.startsWith(origin)) { createWindow(next); return { action: 'deny' }; }
    if (isSite(next)) { createSiteWindow(next); return { action: 'deny' }; }
    if (/^https?:/.test(next)) shell.openExternal(next);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, next) => {
    if (!next.startsWith(origin)) { e.preventDefault(); if (isSite(next)) createSiteWindow(next); else if (/^https?:/.test(next)) shell.openExternal(next); }
  });
  win.loadURL(url);
  return win;
}

function focused() {
  return BrowserWindow.getFocusedWindow() || main || (main = createWindow());
}

function buildMenu() {
  const go = (p) => () => focused().loadURL(`${origin}${p}`);
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {
      label: app.name,
      submenu: [
        { role: 'about' },
        { label: 'Check for Updates…', click: () => updater.check({ manual: true }) },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    { role: 'fileMenu' },
    { role: 'editMenu' },
    {
      label: 'Go',
      submenu: [
        { label: 'Home', accelerator: 'CmdOrCtrl+0', click: go('/hub/#/') },
        { label: 'Effects', accelerator: 'CmdOrCtrl+1', click: go('/hub/#/effects') },
        { label: 'Design systems', accelerator: 'CmdOrCtrl+2', click: go('/hub/#/designs') },
        { label: 'External libraries', accelerator: 'CmdOrCtrl+3', click: go('/hub/#/external') },
        { label: 'Live build', accelerator: 'CmdOrCtrl+B', click: go('/new.html') },
        { label: 'Live build demo page', click: go('/') },
        { type: 'separator' },
        { label: 'Back', accelerator: 'CmdOrCtrl+[', click: () => focused().webContents.navigationHistory.goBack() },
        { label: 'Forward', accelerator: 'CmdOrCtrl+]', click: () => focused().webContents.navigationHistory.goForward() },
      ],
    },
    { role: 'viewMenu' },
    { role: 'windowMenu' },
  ]));
}

app.whenReady().then(async () => {
  try {
    origin = await startServer();
  } catch (error) {
    dialog.showErrorBox('Lively could not start', error.message);
    app.quit();
    return;
  }
  // Microphone for push-to-talk; only our own local pages may ask
  session.defaultSession.setPermissionRequestHandler((wc, permission, callback, details) => {
    const fromUs = (details.requestingUrl || '').startsWith(origin);
    callback(fromUs && ['media', 'clipboard-read', 'clipboard-sanitized-write'].includes(permission));
  });
  if (process.platform === 'darwin') systemPreferences.askForMediaAccess('microphone').catch(() => {});
  buildMenu();
  main = createWindow();
  main.on('closed', () => { main = null; });
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) main = createWindow(); });
  // New versions come from the public GitHub releases
  updater.start();
});

app.on('before-quit', () => { app.isQuitting = true; server?.kill(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
