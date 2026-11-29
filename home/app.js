// Lively Library: every effect and design system in one place, with code to copy.
// Effects come from /lively/components/registry.json; design systems from /designs/manifest.json
// (rebuild it with `node tools/build-designs.mjs`).

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const view = $('#view');
if (/Electron\//.test(navigator.userAgent)) document.documentElement.classList.add('desktop');

const ICON = {
  copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
  code: '<svg viewBox="0 0 24 24"><path d="m8 6-6 6 6 6M16 6l6 6-6 6"/></svg>',
  open: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  zip: '<svg viewBox="0 0 24 24"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
};

// ---------------------------------------------------------------------------
// Data

const state = { effects: [], defs: {}, systems: [], libs: [], q: '', cat: 'all', kind: 'all' };
const textCache = new Map();
const getText = (url) => {
  if (!textCache.has(url)) textCache.set(url, fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${r.status} ${url}`)))));
  return textCache.get(url);
};

async function loadEffects() {
  const reg = await fetch('/lively/components/registry.json').then((r) => r.json()).catch(() => ({ components: [] }));
  state.effects = reg.components;
  // Load every effect definition (for its demo markup). Nothing runs until an element
  // carries data-lv-fx, and nothing on this page does, so this has no visual effect here.
  await Promise.all(reg.components.map((c) => new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = `/lively/components/${c.file}`;
    s.onload = s.onerror = resolve;
    document.head.append(s);
  })));
  for (const d of window.Lively.effects()) state.defs[d.name] = d;
}

async function loadExternal() {
  const m = await fetch('/lively/components/external.json').then((r) => r.json()).catch(() => ({ libraries: [] }));
  state.libs = m.libraries;
}

// A sandboxed preview page for an external library: its CDN files, then its demo code.
// The catalog's html is a template literal (it may build repeated markup with ${...}).
function extDoc(id) {
  const lib = state.libs.find((l) => l.id === id);
  const p = lib.preview;
  let html = p.html;
  try { html = new Function(`return \`${p.html}\``)(); } catch { /* plain markup */ }
  const boot = `(async () => {
    const load = ${JSON.stringify(lib.load)};
    try {
      for (const x of load) {
        if (x.type === 'module' && x.as) { window[x.as] = await import(x.url); continue; }
        await new Promise((ok, no) => {
          const n = document.createElement(x.type === 'css' ? 'link' : 'script');
          if (x.type === 'css') { n.rel = 'stylesheet'; n.href = x.url; } else { n.src = x.url; if (x.type === 'module') n.type = 'module'; }
          n.onload = ok; n.onerror = no; document.head.append(n);
        });
      }
      ${p.js}
      window.__lvSettle(1500);
    } catch (e) { document.body.innerHTML = '<p class=off>Preview needs an internet connection (loads from jsDelivr).</p>'; }
  })();`;
  return `<!doctype html><html><head><meta charset="utf-8"><base href="${location.origin}/"><script src="/hub/preview-shim.js"><\/script><style>html,body{margin:0;height:100%}body{background:#0b0b10;color:#ececf4;font:15px/1.5 ui-sans-serif,system-ui,sans-serif;display:grid;place-items:center;padding:20px;box-sizing:border-box;overflow:hidden}.off{color:#77778f;font-size:13px}${p.css || ''}</style></head><body>${html}<script>${boot.replace(/<\/script/gi, '<\\/script')}<\/script></body></html>`;
}

function libTags(lib) {
  return lib.load.map((x) => (x.type === 'css' ? `<link rel="stylesheet" href="${x.url}">` : x.type === 'module' ? (x.as ? `<script type="module">import * as ${x.as} from '${x.url}'; window.${x.as} = ${x.as};</script>` : `<script type="module" src="${x.url}"></script>`) : `<script src="${x.url}"></script>`)).join('\n');
}

async function loadDesigns() {
  const m = await fetch('/designs/manifest.json').then((r) => r.json()).catch(() => ({ systems: [] }));
  state.systems = m.systems;
}

// ---------------------------------------------------------------------------
// Copyable code

// One self-contained HTML snippet: the demo markup with the effect on, the runtime, the effect
async function effectSnippet(name) {
  const entry = state.effects.find((e) => e.name === name);
  const def = state.defs[name] || {};
  const [runtime, source] = await Promise.all([getText('/hub/fx-runtime.js'), getText(`/lively/components/${entry.file}`)]);
  const doc = new DOMParser().parseFromString(`<body>${def.demo || '<div data-demo-target style="padding:40px;border-radius:12px;background:#1a1a26;color:#fff">Your element</div>'}</body>`, 'text/html');
  const target = doc.querySelector('[data-demo-target]') || doc.body.firstElementChild;
  const kids = [...target.children];
  for (const t of def.target === 'children' && kids.length ? kids : [target]) t.setAttribute('data-lv-fx', name);
  target.removeAttribute('data-demo-target');
  const markup = doc.body.innerHTML.trim();
  return `<!-- ${entry.label} · Lively effect (${entry.category})
     Put data-lv-fx="${name}" on any element${def.target === 'children' ? "'s children" : ''} to use it.
     Tune with --lv-fx-strength, --lv-fx-speed, --lv-fx-color${Object.keys(entry.settings || {}).length ? ', ' + Object.keys(entry.settings).join(', ') : ''}. -->
${markup}

<script>
${runtime.trim()}
</script>
<script>
${source.trim()}
</script>
`;
}

function primaryFile(files) {
  return files.find((f) => /\.(jsx|tsx|ts|js|css)$/.test(f) && !/\.d\.ts$/.test(f)) || files.find((f) => /\.html$/.test(f)) || files[0];
}

async function copy(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  toast('Copied to clipboard');
  if (btn) {
    const was = btn.innerHTML;
    btn.classList.add('done');
    btn.textContent = 'Copied';
    setTimeout(() => { btn.classList.remove('done'); btn.innerHTML = was; }, 1400);
  }
}

let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 1600);
}

// ---------------------------------------------------------------------------
// Tiny syntax highlighter (comments, strings, tags, keywords, numbers)

const KW = /^(const|let|var|function|return|if|else|for|while|of|in|new|class|extends|import|export|from|default|async|await|try|catch|throw|this|null|true|false|undefined|typeof|interface|type)$/;
function highlight(src, file) {
  if (src.length > 250_000) return esc(src);
  const md = /\.md$/.test(file);
  if (md) return esc(src).replace(/^(#{1,6} .*)$/gm, '<span class="tk-k">$1</span>').replace(/(`[^`\n]+`)/g, '<span class="tk-s">$1</span>');
  const re = /(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][\w.-]*)|(\b\d+(?:\.\d+)?(?:px|ms|s|deg|%|rem|em|vh|vw)?\b|#[0-9a-fA-F]{3,8}\b)|([A-Za-z_$][\w$]*)/g;
  let out = '';
  let last = 0;
  for (const m of src.matchAll(re)) {
    out += esc(src.slice(last, m.index));
    last = m.index + m[0].length;
    const [all, c, s, t, n, w] = m;
    if (c) out += `<span class="tk-c">${esc(c)}</span>`;
    else if (s) out += `<span class="tk-s">${esc(s)}</span>`;
    else if (t) out += `<span class="tk-t">${esc(t)}</span>`;
    else if (n) out += `<span class="tk-n">${esc(n)}</span>`;
    else if (w && KW.test(w)) out += `<span class="tk-k">${w}</span>`;
    else out += esc(all);
  }
  return out + esc(src.slice(last));
}

// ---------------------------------------------------------------------------
// Code drawer: tabs of files, each copyable

let drawerFiles = [];
let drawerIdx = 0;
let lastFocus = null;
function openDrawer({ eyebrow, title, note, files }) {
  lastFocus = document.activeElement;
  drawerFiles = files;
  $('#drawer-eyebrow').textContent = eyebrow || '';
  $('#drawer-title').textContent = title;
  $('#drawer-note').textContent = note || '';
  const tabs = $('#file-tabs');
  tabs.innerHTML = files.map((f, i) => `<button role="tab" data-i="${i}">${esc(f.label)}</button>`).join('');
  $('#drawer').hidden = false;
  showFile(0);
  $('#drawer [data-close].icon-btn').focus();
}
async function showFile(i) {
  drawerIdx = i;
  for (const b of $('#file-tabs').children) b.setAttribute('aria-selected', String(Number(b.dataset.i) === i));
  const code = $('#code code');
  code.textContent = 'Loading…';
  const f = drawerFiles[i];
  try {
    const text = await f.text();
    if (drawerIdx !== i) return;
    code.innerHTML = highlight(text, f.label);
    $('#code').scrollTop = 0;
  } catch (e) {
    code.textContent = `Couldn't load this file (${e.message}).`;
  }
}
$('#file-tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showFile(Number(b.dataset.i)); });
$('#copy-file').addEventListener('click', async (e) => copy(await drawerFiles[drawerIdx].text(), e.currentTarget));
for (const d of document.querySelectorAll('.drawer')) {
  d.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDrawer(d); });
}
function closeDrawer(d) {
  d.hidden = true;
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

function openEffectCode(name) {
  const e = state.effects.find((x) => x.name === name);
  openDrawer({
    eyebrow: `Effect · ${e.category}`,
    title: e.label,
    note: `Say "${e.example}" in Live build, or paste the all-in-one snippet into any page.`,
    files: [
      { label: 'All-in-one.html', text: () => effectSnippet(name) },
      { label: e.file, text: () => getText(`/lively/components/${e.file}`) },
      { label: 'fx-runtime.js', text: () => getText('/hub/fx-runtime.js') },
    ],
  });
}

function openFiles({ eyebrow, title, note, paths }) {
  openDrawer({
    eyebrow, title, note,
    files: paths.map((p) => ({ label: p.split('/').slice(-2).join('/'), text: () => getText(`/designs/${encodePath(p)}`) })),
  });
}
const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/');

// ---------------------------------------------------------------------------
// Lazy previews: iframes load near the viewport and unload far from it

const io = new IntersectionObserver((entries) => {
  for (const en of entries) {
    const f = en.target;
    if (en.isIntersecting) {
      if (f.dataset.loaded) continue;
      f.dataset.loaded = '1';
      if (f.dataset.ext) f.srcdoc = extDoc(f.dataset.ext);
      else if (f.dataset.srcdoc) buildSrcdoc(f).then((html) => { if (f.dataset.loaded) f.srcdoc = html; });
      else f.src = f.dataset.src;
    } else if (f.dataset.loaded) {
      delete f.dataset.loaded;
      f.removeAttribute('srcdoc');
      f.src = 'about:blank';
    }
  }
}, { rootMargin: '400px 0px' });

// Component previews that expect their system's CSS/JS on the page get it added here
async function buildSrcdoc(f) {
  const sys = state.systems.find((s) => s.slug === f.dataset.system);
  const html = await getText(`/designs/${encodePath(f.dataset.srcdoc)}`);
  const body = (/<body[^>]*>([\s\S]*)<\/body>/i.exec(html) || [, html])[1];
  const headExtra = (/<head[^>]*>([\s\S]*)<\/head>/i.exec(html) || [, ''])[1];
  const base = `/designs/${encodePath(f.dataset.srcdoc.replace(/[^/]+$/, ''))}`;
  return `<!doctype html><html><head><meta charset="utf-8"><base href="${base}">${sys.previewHead || ''}${headExtra}</head><body>${body}</body></html>`;
}

function frame({ src, srcdoc, system, ext, title, cls = '' }) {
  return `<div class="frame ${cls}"><div class="ph">Loading preview…</div><iframe title="${esc(title)}" loading="lazy" ${src ? `data-src="${esc(src)}"` : ''} ${srcdoc ? `data-srcdoc="${esc(srcdoc)}" data-system="${esc(system)}"` : ''} ${ext ? `data-ext="${esc(ext)}" sandbox="allow-scripts"` : ''}></iframe></div>`;
}
function observeFrames() {
  for (const f of view.querySelectorAll('iframe')) {
    io.observe(f);
    // Previews freeze after their first moments and play while their card is hovered
    const card = f.closest('.card') || f.parentElement;
    if (card.dataset.hoverPlay) continue;
    card.dataset.hoverPlay = '1';
    const send = (m) => { for (const x of card.querySelectorAll('iframe')) x.contentWindow?.postMessage({ lvPreview: m }, '*'); };
    card.addEventListener('mouseenter', () => { card.dataset.hot = '1'; send('play'); });
    card.addEventListener('mouseleave', () => { delete card.dataset.hot; send('pause'); });
    f.addEventListener('load', () => { if (card.dataset.hot) send('play'); });
  }
}

// ---------------------------------------------------------------------------
// Views

const match = (q, ...fields) => !q || fields.join(' ').toLowerCase().includes(q);

function renderEffects() {
  const q = state.q;
  const cats = {};
  for (const e of state.effects) cats[e.category] = (cats[e.category] || 0) + 1;
  const list = state.effects.filter((e) => (state.cat === 'all' || e.category === state.cat) && match(q, e.name, e.label, e.category, (e.vibe || []).join(' '), e.example));
  view.innerHTML = `
    <section class="hero">
      <div>
        <p class="eyebrow">Effects</p>
        <h1>Effects I've built</h1>
        <p>Every animated effect in Lively, running live. Copy the all-in-one snippet into any page, or say the phrase in Live build.</p>
      </div>
    </section>
    <div class="chips" role="toolbar" aria-label="Filter by category">
      ${['all', ...Object.keys(cats).sort()].map((c) => `<button class="chip" data-cat="${c}" aria-pressed="${state.cat === c}">${c === 'all' ? 'All' : esc(c.replace('-', ' '))}<span class="n">${c === 'all' ? state.effects.length : cats[c]}</span></button>`).join('')}
    </div>
    ${list.length ? `<div class="grid">${list.map((e) => `
      <article class="card" data-fx="${e.name}">
        ${frame({ src: `/hub/fx.html?name=${encodeURIComponent(e.name)}`, title: `${e.label} preview`, cls: 'fx' })}
        <div class="card-body">
          <div class="card-title"><h3>${esc(e.label)}</h3><span class="tag cat">${esc(e.category)}</span></div>
          <p class="say">Say <q>${esc(e.example)}</q></p>
          <div class="tags">${(e.vibe || []).map((v) => `<span class="tag">${esc(v)}</span>`).join('')}</div>
          <div class="card-actions">
            <button class="btn primary" data-copy-fx="${e.name}">${ICON.copy} Copy code</button>
            <button class="btn" data-view-fx="${e.name}">${ICON.code} View code</button>
          </div>
        </div>
      </article>`).join('')}</div>` : `<p class="empty">No effects match "${esc(state.q)}".</p>`}`;
  observeFrames();
}

function renderExternal() {
  const q = state.q;
  const kinds = {};
  for (const l of state.libs) kinds[l.kind] = (kinds[l.kind] || 0) + 1;
  const list = state.libs.filter((l) => (state.kind === 'all' || l.kind === state.kind) && match(q, l.name, l.kind, l.description, l.license));
  view.innerHTML = `
    <section class="hero">
      <div>
        <p class="eyebrow">External libraries</p>
        <h1>UI libraries, plugged in</h1>
        <p>Hand-picked open-source libraries, running live. Open the official site inside the app, copy the CDN tags, or say <q>load the GSAP library</q> in Live build and Lively adds it to the page.</p>
      </div>
    </section>
    <div class="chips" role="toolbar" aria-label="Filter by kind">
      ${['all', ...Object.keys(kinds).sort()].map((k) => `<button class="chip" data-kind="${k}" aria-pressed="${state.kind === k}">${k === 'all' ? 'All' : esc(k.replace('-', ' '))}<span class="n">${k === 'all' ? state.libs.length : kinds[k]}</span></button>`).join('')}
    </div>
    ${list.length ? `<div class="grid">${list.map((l) => `
      <article class="card" data-lib="${l.id}">
        ${l.preview ? frame({ ext: l.id, title: `${l.name} preview` }) : `<div class="frame"><div class="nopreview"><div><b>${esc(l.name)}</b>React components: open the site to browse them</div></div></div>`}
        <div class="card-body">
          <div class="card-title"><h3>${esc(l.name)}</h3><span class="tag cat">${esc(l.kind)}</span></div>
          <p class="say">${esc(l.description)}</p>
          <div class="tags"><span class="tag lic">${esc(l.license)}</span>${l.usable ? `<span class="tag phrase">Live build: <q>load the ${esc(l.name)} library</q></span>` : '<span class="tag">needs React</span>'}</div>
          <div class="card-actions">
            <a class="btn primary" href="${esc(l.site)}" target="_blank" rel="noopener">${ICON.open} Open site</a>
            ${l.load.length ? `<button class="btn" data-copy-lib="${l.id}">${ICON.copy} Copy tags</button>` : ''}
            <a class="btn" href="${esc(l.repo)}" target="_blank" rel="noopener">${ICON.code} Source</a>
          </div>
        </div>
      </article>`).join('')}</div>` : `<p class="empty">No libraries match "${esc(state.q)}".</p>`}`;
  observeFrames();
}

function systemFacts(s) {
  return `<div class="facts"><span><b>${s.components.length}</b> components</span><span><b>${s.setup.length}</b> setup files</span></div>`;
}

function renderDesigns() {
  const q = state.q;
  const list = state.systems.filter((s) => match(q, s.name, s.tagline, s.description, s.components.map((c) => c.name).join(' ')));
  view.innerHTML = `
    <section class="hero">
      <div>
        <p class="eyebrow">Design systems</p>
        <h1>Design styles I've made</h1>
        <p>Full design systems with tokens, components and live previews. Browse a system to copy any component, or download the whole thing.</p>
      </div>
    </section>
    ${list.length ? `<div class="systems">${list.map((s) => `
      <article class="system">
        ${s.preview ? frame({ src: `/designs/${encodePath(s.preview)}`, title: `${s.name} preview`, cls: 'scaled' }) : `<div class="frame"><div class="nopreview"><div><b>${esc(s.name)}</b>No preview page</div></div></div>`}
        <div class="system-body">
          <p class="eyebrow">Design system</p>
          <h2>${esc(s.name)}</h2>
          <p class="tagline">${esc(s.tagline)}</p>
          <p class="desc">${esc(s.description)}</p>
          ${systemFacts(s)}
          <div class="card-actions">
            <a class="btn primary" href="#/design/${s.slug}">${ICON.grid} Browse components</a>
            ${s.preview ? `<a class="btn" href="/designs/${encodePath(s.preview)}" target="_blank" rel="noopener">${ICON.open} Full preview</a>` : ''}
            ${s.zip ? `<a class="btn" href="/designs/${encodePath(s.zip)}" download>${ICON.zip} Download .zip</a>` : ''}
          </div>
        </div>
      </article>`).join('')}</div>` : `<p class="empty">No design systems match "${esc(state.q)}".</p>`}`;
  observeFrames();
}

function renderSystem(slug) {
  const s = state.systems.find((x) => x.slug === slug);
  if (!s) { location.hash = '#/designs'; return; }
  const q = state.q;
  const comps = s.components.filter((c) => match(q, c.name, c.group || ''));
  // Group components; a group whose members share one preview shows it once
  const groups = new Map();
  for (const c of comps) {
    const g = c.group || '';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(c);
  }
  const card = (c, withPreview) => `
    <article class="card">
      ${withPreview ? (c.wrap ? frame({ srcdoc: c.preview, system: s.slug, title: `${c.name} preview` }) : frame({ src: `/designs/${encodePath(c.preview)}`, title: `${c.name} preview` })) : ''}
      <div class="card-body">
        <div class="card-title"><h3>${esc(c.name)}</h3>${c.group ? `<span class="tag cat">${esc(c.group)}</span>` : ''}</div>
        ${c.subtitle ? `<p class="say">${esc(c.subtitle)}</p>` : ''}
        <div class="tags">${c.files.map((f) => `<span class="tag file-pill">${esc(f.split('/').pop())}</span>`).join('')}</div>
        <div class="card-actions">
          <button class="btn primary" data-copy-path="${esc(primaryFile(c.files))}">${ICON.copy} Copy code</button>
          <button class="btn" data-view-comp="${esc(c.name)}">${ICON.code} View code</button>
        </div>
      </div>
    </article>`;
  let body = '';
  for (const [g, items] of groups) {
    const shared = items.length > 1 && items.every((c) => c.preview && c.preview === items[0].preview);
    if (g) body += `<p class="group-label">${esc(g)}</p>`;
    if (shared) {
      body += `<article class="card" style="grid-column:1/-1">${frame({ src: `/designs/${encodePath(items[0].preview)}`, title: `${g} preview`, cls: 'tall' })}</article>`;
      body += items.map((c) => card(c, false)).join('');
    } else {
      body += items.map((c) => card(c, !!c.preview)).join('');
    }
  }
  view.innerHTML = `
    <a class="back" href="#/designs">${ICON.back} All design systems</a>
    <section class="hero">
      <div>
        <p class="eyebrow">Design system</p>
        <h1>${esc(s.name)}</h1>
        <p>${esc(s.tagline)}</p>
      </div>
      <div class="card-actions">
        ${s.preview ? `<a class="btn" href="/designs/${encodePath(s.preview)}" target="_blank" rel="noopener">${ICON.open} Full preview</a>` : ''}
        <button class="btn" data-view-readme>${ICON.code} README</button>
        ${s.zip ? `<a class="btn primary" href="/designs/${encodePath(s.zip)}" download>${ICON.zip} Download .zip</a>` : ''}
      </div>
    </section>
    ${s.preview ? `<article class="card">${frame({ src: `/designs/${encodePath(s.preview)}`, title: `${s.name} preview`, cls: 'tall scaled' })}</article>` : ''}
    <div class="section-title"><h2>Setup</h2><span>Add these to your project first</span></div>
    <div class="files">
      ${s.setup.map((f) => `<button class="btn file-pill" data-view-setup="${esc(f)}">${ICON.code} ${esc(f.split('/').slice(1).join('/'))}</button>`).join('')}
      ${s.setup.length ? `<button class="btn primary" data-copy-setup>${ICON.copy} Copy all setup</button>` : ''}
    </div>
    <div class="section-title"><h2>Components</h2><span>${comps.length} of ${s.components.length}</span></div>
    ${comps.length ? `<div class="grid">${body}</div>` : `<p class="empty">No components match "${esc(state.q)}".</p>`}`;
  view.dataset.system = slug;
  observeFrames();
}

// Home: the name writes itself in script, then the three ways in
function renderHome() {
  const newest = state.effects.find((e) => e.name === 'page-flythrough') || state.effects[state.effects.length - 1];
  const doors = [
    { href: '#/effects', cls: 'fx', title: 'Effects', n: state.effects.length, text: 'Animated effects running live. Copy the code or say the phrase.' },
    { href: '#/designs', cls: 'ds', title: 'Design systems', n: state.systems.length, text: 'Full styles with tokens and components, ready to drop in.' },
    { href: '/new.html', cls: 'lb', title: 'Live build', n: null, text: 'Start from an empty page and build it by talking.' },
  ];
  view.innerHTML = `
    <section class="home">
      <h1 class="sign" title="Write it again">
        <span class="sr">Lively</span>
        <svg viewBox="0 0 900 290" aria-hidden="true" focusable="false">
          <text x="450" y="196" text-anchor="middle">${[...'Lively'].map((c, i) => `<tspan style="--i:${i}">${c}</tspan>`).join('')}</text>
          <path class="swash" pathLength="1" d=""/>
        </svg>
      </h1>
      <p class="home-tag">Talk to your interface. Watch it change.</p>
      <nav class="doors" aria-label="Start here">
        ${doors.map((d, i) => `
          <a class="door ${d.cls}" href="${d.href}" style="--d:${i}">
            <span class="door-art" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="door-title">${d.title}${d.n != null ? ` <span class="count">${d.n}</span>` : ''}</span>
            <span class="door-text">${d.text}</span>
            <span class="door-go" aria-hidden="true">${ICON.back}</span>
          </a>`).join('')}
      </nav>
      ${newest ? `
      <article class="newest">
        ${frame({ src: `/hub/fx.html?name=${encodeURIComponent(newest.name)}`, title: `${newest.label} preview`, cls: 'fx' })}
        <div class="newest-body">
          <p class="eyebrow">Newest effect</p>
          <h2>${esc(newest.label)}</h2>
          <p class="say">Say <q>${esc(newest.example)}</q></p>
          <div class="card-actions">
            <button class="btn primary" data-copy-fx="${newest.name}">${ICON.copy} Copy code</button>
            <a class="btn" href="#/effects">${ICON.grid} All effects</a>
          </div>
        </div>
      </article>` : ''}
    </section>`;
  const sign = $('.sign', view);
  sign.addEventListener('click', () => { sign.classList.remove('go'); void sign.offsetWidth; sign.classList.add('go'); });
  // Lay the swash under the word once the script font has loaded, then start writing
  document.fonts.ready.then(() => {
    const text = $('text', sign), b = text.getBBox();
    const y = b.y + b.height * 0.9, x0 = b.x + b.width * 0.1, x1 = b.x + b.width * 0.9;
    $('.swash', sign).setAttribute('d', `M${x0} ${y} C ${x0 + (x1 - x0) * 0.3} ${y - 26}, ${x0 + (x1 - x0) * 0.72} ${y - 30}, ${x1} ${y - 10} S ${x1 + 14} ${y + 8}, ${x1 - 22} ${y + 12}`);
    sign.classList.add('go');
  });
  observeFrames();
}

// ---------------------------------------------------------------------------
// Routing + events

const isHome = () => { const page = location.hash.split('/')[1]; return !page || page === 'home'; };

function route() {
  for (const f of view.querySelectorAll('iframe')) io.unobserve(f);
  const [, page, arg] = location.hash.split('/');
  const tab = !page || page === 'home' ? 'home' : page === 'design' || page === 'designs' ? 'designs' : page === 'external' ? 'external' : 'effects';
  document.body.dataset.page = tab;
  for (const a of document.querySelectorAll('.tabs a')) {
    if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  delete view.dataset.system;
  if (tab === 'home') renderHome();
  else if (page === 'design' && arg) renderSystem(decodeURIComponent(arg));
  else if (tab === 'designs') renderDesigns();
  else if (tab === 'external') renderExternal();
  else renderEffects();
}

view.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.cat) { state.cat = b.dataset.cat; renderEffects(); return; }
  if (b.dataset.kind) { state.kind = b.dataset.kind; renderExternal(); return; }
  if (b.dataset.copyLib) return copy(libTags(state.libs.find((l) => l.id === b.dataset.copyLib)), b);
  if (b.dataset.copyFx) return copy(await effectSnippet(b.dataset.copyFx), b);
  if (b.dataset.viewFx) return openEffectCode(b.dataset.viewFx);
  const sys = state.systems.find((s) => s.slug === view.dataset.system);
  if (b.dataset.copyPath) return copy(await getText(`/designs/${encodePath(b.dataset.copyPath)}`), b);
  if (b.dataset.viewComp && sys) {
    const c = sys.components.find((x) => x.name === b.dataset.viewComp);
    return openFiles({ eyebrow: `${sys.name}${c.group ? ` · ${c.group}` : ''}`, title: c.name, note: sys.setup.length ? 'Needs the setup files from this system (see Setup).' : '', paths: c.files });
  }
  if (b.dataset.viewSetup && sys) {
    const i = sys.setup.indexOf(b.dataset.viewSetup);
    openFiles({ eyebrow: sys.name, title: 'Setup files', paths: sys.setup });
    return showFile(Math.max(0, i));
  }
  if ('copySetup' in b.dataset && sys) {
    const parts = await Promise.all(sys.setup.map(async (f) => `/* ===== ${f.split('/').slice(1).join('/')} ===== */\n${await getText(`/designs/${encodePath(f)}`)}`));
    return copy(parts.join('\n\n'), b);
  }
  if ('viewReadme' in b.dataset && sys) return openFiles({ eyebrow: sys.name, title: 'README', paths: [sys.readme] });
});

const q = $('#q');
let qT;
q.addEventListener('input', () => {
  clearTimeout(qT);
  qT = setTimeout(() => {
    state.q = q.value.trim().toLowerCase();
    // Searching from home shows the matching effects
    if (state.q && isHome()) location.hash = '#/effects'; else route();
  }, 120);
});
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== q && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
  if (e.key === 'Escape') for (const d of document.querySelectorAll('.drawer:not([hidden])')) closeDrawer(d);
});
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });

// ---------------------------------------------------------------------------
// Settings (same server endpoint as the in-page Lively settings)

const S = { provider: $('#s-provider'), key: $('#s-key'), label: $('#s-key-label'), model: $('#s-model'), status: $('#s-status'), save: $('#s-save'), remove: $('#s-remove') };
async function settings(payload) {
  try {
    const res = await fetch('/lively/config', payload ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) } : {});
    const data = await res.json();
    if (!res.ok) { S.status.className = 'status bad'; S.status.textContent = data.error || 'Couldn\'t save that.'; return false; }
    const openai = data.provider === 'openai';
    const who = openai ? 'OpenAI' : 'Claude';
    S.provider.value = data.provider;
    S.label.textContent = openai ? 'OpenAI API key' : 'Anthropic API key';
    S.key.placeholder = openai ? 'sk-…' : 'sk-ant-…';
    S.model.innerHTML = data.models.map((m) => `<option value="${esc(m.id)}"${m.id === data.model ? ' selected' : ''}>${esc(m.label)}</option>`).join('');
    S.remove.disabled = data.source !== 'settings';
    S.status.className = `status${data.source ? ' ok' : ''}`;
    S.status.textContent = data.source === 'settings' ? `${who} is on — using your saved key (${data.hint}).`
      : data.source === 'environment' ? `${who} is on — using the key from the environment.`
        : `No ${who} key yet. Library phrases still work.`;
    if (!openai) S.status.textContent += data.providers.openai.source ? ' Voice: on (OpenAI key saved).' : ' Voice in the desktop app needs an OpenAI key.';
    return true;
  } catch {
    S.status.className = 'status bad';
    S.status.textContent = 'Can\'t reach the Lively server.';
    return false;
  }
}
$('#open-settings').addEventListener('click', () => { lastFocus = document.activeElement; $('#settings').hidden = false; settings(); S.provider.focus(); });
S.provider.addEventListener('change', () => settings({ provider: S.provider.value }));
S.model.addEventListener('change', () => settings({ model: S.model.value }));
S.remove.addEventListener('click', () => settings({ removeKey: true }));
$('#settings-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const key = S.key.value.trim();
  if (!key) { toast('Paste your API key first'); return; }
  S.save.disabled = true;
  S.status.className = 'status';
  S.status.textContent = `Checking the key with ${S.provider.value === 'openai' ? 'OpenAI' : 'Anthropic'}…`;
  const ok = await settings({ provider: S.provider.value, apiKey: key });
  S.save.disabled = false;
  if (ok) { S.key.value = ''; toast('Key saved'); }
});

// ---------------------------------------------------------------------------

view.innerHTML = '<p class="empty">Loading the library…</p>';
await Promise.all([loadEffects(), loadDesigns(), loadExternal()]);
$('[data-count="external"]').textContent = state.libs.length;
$('[data-count="effects"]').textContent = state.effects.length;
$('[data-count="designs"]').textContent = state.systems.length;
route();
