/*
 * Lively — talk to your UI while it changes.
 *
 * Drop-in dev overlay: <script src="/lively/lively.js"></script>
 *   Hold ⌥ Option (or the mic button) and speak, or press / to type.
 *   Point at something while you talk to change "this".
 *
 * Every change is data: a per-element map of CSS values (plus a hover-effect
 * attribute). The state is rebuilt from the utterance on every partial
 * transcript, and the page morphs from what's on screen to the new state, so
 * speech feels like turning a dial.
 */
(() => {
  if (window.Lively) return;

  const script = document.currentScript;
  const ENDPOINT = (script && script.dataset.endpoint) || '/lively';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUR = REDUCED ? 120 : 650;
  const EASE = 'cubic-bezier(.2, .8, .2, 1)';
  const ACCENT = '#8b6cff';
  // Tailwind's official in-browser compiler; built components are Tailwind snippets
  const TAILWIND_CDN = 'https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.1.11';

  // ---------------------------------------------------------------------------
  // Element registry + original values

  let nextId = 1;
  const els = new Map();
  const orig = new Map(); // id -> { inline: {prop: v}, computed: {prop: v} }

  function idOf(el) {
    if (!el.dataset.livelyId) {
      el.dataset.livelyId = String(nextId++);
      els.set(el.dataset.livelyId, el);
    }
    return el.dataset.livelyId;
  }

  // Props starting with @ are attributes (e.g. @hover -> data-lv-hover), not CSS
  const attrOf = (prop) => `data-lv-${prop.slice(1)}`;

  function snapshot(el, prop) {
    const id = idOf(el);
    let o = orig.get(id);
    if (!o) orig.set(id, (o = { inline: {}, computed: {} }));
    if (!(prop in o.inline)) {
      if (prop[0] === '@') {
        o.inline[prop] = o.computed[prop] = el.getAttribute(attrOf(prop)) || '';
      } else if (prop[0] === '~') {
        // Content props: ~text is the element's own text, ~exists places an element Lively added
        o.inline[prop] = o.computed[prop] = prop === '~text' ? textOf(el) : el.isConnected ? '1' : '';
      } else {
        o.inline[prop] = el.style.getPropertyValue(prop);
        o.computed[prop] = getComputedStyle(el).getPropertyValue(prop);
      }
    }
    return o;
  }

  // ---------------------------------------------------------------------------
  // State helpers. A state is { [elementId]: { [cssProp]: value } }.

  const clone = (st) => JSON.parse(JSON.stringify(st));
  const px = (v) => `${Math.round(v * 100) / 100}px`;
  const num = (v) => parseFloat(v) || 0;

  const BOX = (p) => [`${p}-top`, `${p}-right`, `${p}-bottom`, `${p}-left`];
  const BORDER_SIDES = (k) => ['top', 'right', 'bottom', 'left'].map((s) => `border-${s}-${k}`);
  const CORNERS = ['border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius'];
  const ANIM_PROPS = ['animation-name', 'animation-duration', 'animation-timing-function', 'animation-iteration-count', 'animation-fill-mode', 'animation-delay'];
  const SHORTHANDS = {
    padding: BOX('padding'),
    margin: BOX('margin'),
    'border-radius': CORNERS,
    gap: ['row-gap', 'column-gap'],
    'border-width': BORDER_SIDES('width'),
    'border-style': BORDER_SIDES('style'),
    'border-color': BORDER_SIDES('color'),
  };

  function splitBox(value, n) {
    const parts = String(value).trim().split(/\s+(?![^(]*\))/);
    if (n === 2) return [parts[0], parts[1] ?? parts[0]];
    const [a, b = a, c = a, d = b] = parts;
    return [a, b, c, d];
  }

  function expand(prop, value) {
    if (prop === 'border') {
      const tokens = String(value).trim().split(/\s+(?![^(]*\))/);
      const out = [];
      const styles = /^(none|solid|dashed|dotted|double|groove|ridge|inset|outset)$/;
      const width = tokens.find((t) => /^\d|^(thin|medium|thick)$/.test(t));
      const style = tokens.find((t) => styles.test(t));
      const color = tokens.filter((t) => t !== width && t !== style).join(' ');
      if (width) out.push(...expand('border-width', width));
      if (style) out.push(...expand('border-style', style));
      if (color) out.push(...expand('border-color', color));
      return out;
    }
    if (prop === 'background') {
      return /gradient|url\(/.test(value) ? [['background-image', value]] : [['background-color', value], ['background-image', 'none']];
    }
    const longhands = SHORTHANDS[prop];
    if (!longhands) return [[prop, value]];
    if (prop === 'border-radius') value = String(value).split('/')[0];
    const vals = splitBox(value, longhands.length);
    return longhands.map((p, i) => [p, vals[i]]);
  }

  function get(st, el, prop) {
    const v = st[idOf(el)]?.[prop];
    return v != null ? v : snapshot(el, prop).computed[prop];
  }

  function set(st, el, prop, value) {
    for (const [p, v] of expand(prop, value)) {
      snapshot(el, p);
      (st[idOf(el)] ||= {})[p] = String(v);
    }
  }

  function unset(st, el, props) {
    const s = st[idOf(el)];
    if (!s) return;
    for (const p of props) for (const [lp] of expand(p, '0')) delete s[lp];
  }

  // ---------------------------------------------------------------------------
  // Motion + hover library: keyframes and hover rules Lively injects into the page

  const ANIMS = {
    'fade-in': { kf: 'from { opacity: 0 }', dur: '.7s', ease: 'ease-out', iter: '1' },
    'slide-up': { kf: 'from { opacity: 0; translate: 0 28px }', dur: '.7s', ease: EASE, iter: '1' },
    'slide-down': { kf: 'from { opacity: 0; translate: 0 -28px }', dur: '.7s', ease: EASE, iter: '1' },
    'slide-left': { kf: 'from { opacity: 0; translate: 36px 0 }', dur: '.7s', ease: EASE, iter: '1' },
    'slide-right': { kf: 'from { opacity: 0; translate: -36px 0 }', dur: '.7s', ease: EASE, iter: '1' },
    'pop-in': { kf: '0% { opacity: 0; scale: .85 } 60% { opacity: 1; scale: 1.04 } 100% { scale: 1 }', dur: '.6s', ease: EASE, iter: '1' },
    'blur-in': { kf: 'from { opacity: 0; filter: blur(14px) }', dur: '.8s', ease: 'ease-out', iter: '1' },
    'flip-in': { kf: 'from { opacity: 0; rotate: x 80deg }', dur: '.8s', ease: EASE, iter: '1' },
    bounce: { kf: '0%, 100% { translate: 0 0 } 40% { translate: 0 -14px } 60% { translate: 0 -6px }', dur: '1.4s', ease: 'ease-in-out', iter: 'infinite' },
    pulse: { kf: '50% { scale: 1.04 }', dur: '1.8s', ease: 'ease-in-out', iter: 'infinite' },
    float: { kf: '50% { translate: 0 -10px }', dur: '3.2s', ease: 'ease-in-out', iter: 'infinite' },
    spin: { kf: 'to { rotate: 360deg }', dur: '1.4s', ease: 'linear', iter: 'infinite' },
    shake: { kf: '0%, 100% { translate: 0 } 20% { translate: -7px 0 } 40% { translate: 7px 0 } 60% { translate: -4px 0 } 80% { translate: 4px 0 }', dur: '.5s', ease: 'ease-in-out', iter: '2' },
    wiggle: { kf: '25% { rotate: -3deg } 75% { rotate: 3deg }', dur: '.9s', ease: 'ease-in-out', iter: 'infinite' },
    glow: { kf: `50% { filter: drop-shadow(0 0 16px ${ACCENT}) }`, dur: '2.2s', ease: 'ease-in-out', iter: 'infinite' },
    breathe: { kf: '50% { opacity: .75; scale: .985 }', dur: '3s', ease: 'ease-in-out', iter: 'infinite' },
    'gradient-shift': { kf: '0%, 100% { background-position: 0% 50% } 50% { background-position: 100% 50% }', dur: '6s', ease: 'ease-in-out', iter: 'infinite' },
    'drop-in': { kf: '0% { opacity: 0; translate: 0 -48px } 60% { opacity: 1; translate: 0 6px } 100% { translate: 0 0 }', dur: '.7s', ease: EASE, iter: '1' },
    'roll-in': { kf: 'from { opacity: 0; translate: -80px 0; rotate: -100deg }', dur: '.8s', ease: EASE, iter: '1' },
    swing: { kf: '20% { rotate: 10deg } 40% { rotate: -7deg } 60% { rotate: 4deg } 80% { rotate: -2deg } 100% { rotate: 0deg }', dur: '1s', ease: 'ease-in-out', iter: '1' },
    jelly: { kf: '0%, 100% { scale: 1 1 } 30% { scale: 1.16 .84 } 40% { scale: .86 1.14 } 55% { scale: 1.06 .94 } 70% { scale: .98 1.02 }', dur: '.9s', ease: 'ease-in-out', iter: '1' },
  };

  const HOVERS = {
    lift: { css: 'translate: 0 -4px; box-shadow: 0 18px 36px rgba(20, 16, 50, .22) !important' },
    grow: { css: 'scale: 1.04' },
    glow: { css: `box-shadow: 0 0 0 1px rgba(139, 108, 255, .55), 0 0 30px rgba(139, 108, 255, .55) !important` },
    brighten: { css: 'filter: brightness(1.08)' },
    darken: { css: 'filter: brightness(.92)' },
    tilt: { css: 'rotate: -1.5deg' },
    underline: { css: 'text-decoration: underline; text-underline-offset: 4px' },
    press: { css: 'scale: .96', state: 'active' },
  };

  const motionCss = () => [
    ...Object.entries(ANIMS).map(([n, a]) => `@keyframes lv-${n} { ${a.kf} }`),
    '[data-lv-hover] { transition: translate .25s cubic-bezier(.2,.8,.2,1), scale .25s cubic-bezier(.2,.8,.2,1), rotate .25s, box-shadow .25s, filter .25s; }',
    ...Object.entries(HOVERS).map(([n, h]) => `[data-lv-hover~="${n}"]:${h.state || 'hover'} { ${h.css} }`),
  ].join('\n');

  // ---------------------------------------------------------------------------
  // Effects: animated components from lively/components/ (see library/CONTRACT.md).
  // An effect is a data-lv-fx token plus CSS variables, so it lives in the state
  // like any other change; --lv-fx-in morphs 0 -> 1 so effects animate in.

  const FX = {};
  const FX_VARS = { '--lv-fx-in': ['<number>', '0'], '--lv-fx-strength': ['<number>', '1'], '--lv-fx-speed': ['<number>', '1'], '--lv-fx-color': ['<color>', ACCENT] };

  function registerVars(vars) {
    for (const [name, [syntax, initialValue]] of Object.entries(vars)) {
      try { CSS.registerProperty({ name, syntax, inherits: true, initialValue }); } catch { /* already registered */ }
    }
  }
  registerVars(FX_VARS);

  const fxStyle = document.createElement('style');
  fxStyle.id = 'lively-fx';

  // Start or stop each effect's JS as its token appears on or leaves an element
  function syncFx(el) {
    const want = new Set((el.getAttribute('data-lv-fx') || '').split(' ').filter((n) => FX[n] && FX[n].setup));
    const have = (el._lvFx ||= new Map());
    for (const [n, stop] of have) if (!want.has(n)) { if (stop) stop(); have.delete(n); }
    for (const n of want) if (!have.has(n)) have.set(n, FX[n].setup(el, { reduced: REDUCED }) || null);
  }
  new MutationObserver((muts) => { for (const m of muts) syncFx(m.target); })
    .observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['data-lv-fx'] });

  function component(def) {
    FX[def.name] = def;
    registerVars(def.vars || {});
    fxStyle.textContent = Object.values(FX).map((d) => d.css).join('\n');
    if (!fxStyle.isConnected) document.head.append(fxStyle);
    if (def.match) {
      LIBRARY.unshift({ cat: 'Effects', label: def.label, ex: def.example, re: def.match, ops: () => [{ op: 'fx', name: def.name }] });
    }
    for (const el of document.querySelectorAll(`[data-lv-fx~="${def.name}"]`)) syncFx(el);
    // Effects arrive after the side panel first renders: refresh it once they've settled
    clearTimeout(component.t);
    component.t = setTimeout(() => { if (openPanel === 'library') renderLibrary(); }, 80);
  }

  // External libraries (components/external.json): "load the gsap library" adds its CDN tags to
  // the page, and they're listed in the session and in the hand-off to Claude
  const LIBS = {};
  const loadedLibs = [];
  function registerLibraries(list) {
    for (const lib of list || []) {
      if (!lib.usable || !lib.load.length) continue;
      LIBS[lib.id] = lib;
      const a = `(?:${lib.aliases.map((x) => x.replace(/\\\.\?/g, '[. ]?')).join('|')})`; // "anime.js" may arrive as "anime js"
      LIBRARY.unshift({ cat: 'Libraries', label: `Load ${lib.name}`, ex: `load the ${lib.name.toLowerCase()} library`,
        re: new RegExp(`\\b(?:(?:use|add|bring in|include) (?:the )?${a} (?:library|lib|package)|(?:load|install|import|plug in) (?:the )?${a}(?: library| lib| package)?)\\b`),
        ops: () => [{ op: 'lib', id: lib.id }] });
    }
  }
  async function useLibrary(id) {
    const lib = LIBS[id];
    if (!lib) return false;
    if (loadedLibs.includes(id)) { toast(`${lib.name} is already on the page`); return true; }
    loadedLibs.push(id);
    try {
      for (const x of lib.load) {
        await new Promise((ok, no) => {
          const n = document.createElement(x.type === 'css' ? 'link' : 'script');
          n.setAttribute('data-lively-lib', id);
          if (x.type === 'css') { n.rel = 'stylesheet'; n.href = x.url; }
          else if (x.type === 'module' && x.as) { n.type = 'module'; n.textContent = `import * as m from '${x.url}'; window.${x.as} = m; dispatchEvent(new Event('lively-lib-${id}'));`; addEventListener(`lively-lib-${id}`, ok, { once: true }); n.onerror = no; document.head.append(n); return; }
          else { n.src = x.url; if (x.type === 'module') n.type = 'module'; }
          n.onload = ok; n.onerror = no;
          document.head.append(n);
        });
      }
      if (lib.init) new Function(lib.init)();
      toast(`${lib.name} loaded${lib.global ? ` (window.${lib.global})` : ''}`);
      persist();
      return true;
    } catch {
      loadedLibs.splice(loadedLibs.indexOf(id), 1);
      toast(`Couldn't load ${lib.name} (needs an internet connection)`);
      return false;
    }
  }
  // Library commands are side effects, not style changes: run them and drop them from the list
  function takeLibs(cmds) {
    let any = false;
    const rest = cmds.filter((c) => {
      const libs = (c.ops || []).filter((o) => o.op === 'lib');
      for (const o of libs) { useLibrary(o.id); any = true; }
      return !libs.length;
    });
    return { rest, any };
  }
  const libTag = (x) => (x.type === 'css' ? `<link rel="stylesheet" href="${x.url}">` : x.type === 'module' ? (x.as ? `<script type="module">import * as ${x.as} from '${x.url}'; window.${x.as} = ${x.as};</script>` : `<script type="module" src="${x.url}"></script>`) : `<script src="${x.url}"></script>`);

  // Components ship as separate files next to lively.js, listed in components/registry.json
  async function loadComponents() {
    const base = new URL('components/', (script && script.src) || location.href);
    fetch(new URL('external.json', base)).then((r) => r.json()).then((d) => registerLibraries(d.libraries)).catch(() => {});
    const registry = await fetch(new URL('registry.json', base)).then((r) => r.json()).catch(() => null);
    for (const c of (registry && registry.components) || []) {
      const s = document.createElement('script');
      s.src = new URL(c.file, base);
      s.async = false;
      document.head.append(s);
    }
  }

  // ---------------------------------------------------------------------------
  // Morph engine

  const DISCRETE = new Set([
    'display', 'flex-direction', 'flex-wrap', 'order', 'grid-template-columns', 'justify-content',
    'align-items', 'align-self', 'justify-self', 'justify-items', 'align-content', 'text-align', 'text-transform', 'text-decoration', 'overflow', 'pointer-events',
    'background-image', 'background-clip', 'font-family', 'font-style', 'visibility', 'position', 'z-index', 'transition',
    'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style', ...ANIM_PROPS,
  ]);
  const LAYOUT = new Set(['order', 'grid-template-columns', 'flex-direction', 'display', 'flex-wrap', 'justify-content', 'align-items', 'justify-items', 'align-content']);
  // Props that move the element itself inside its parent: its siblings (and it) slide to their new places
  const SELF_LAYOUT = new Set(['align-self', 'justify-self']);
  const camel = (p) => (p.startsWith('--') ? p : p.replace(/-([a-z])/g, (_, c) => c.toUpperCase()));

  function setInline(el, prop, value) {
    if (prop[0] === '~') return prop === '~text' ? setText(el, value) : placeNew(el, value);
    if (prop[0] === '@') {
      if (value) el.setAttribute(attrOf(prop), value);
      else el.removeAttribute(attrOf(prop));
      return;
    }
    if (value === '' || value == null) el.style.removeProperty(prop);
    else el.style.setProperty(prop, value);
    if (prop === 'backdrop-filter') setInline(el, '-webkit-backdrop-filter', value);
    if (prop === 'background-clip') setInline(el, '-webkit-background-clip', value);
  }

  function morph(el, target) {
    const props = Object.keys(target);
    // A new element arriving: take its styles as they are, then placeNew() animates it in
    if (target['~exists'] && !el.isConnected) {
      for (const p of props) if (p !== '~exists') setInline(el, p, target[p]);
      return placeNew(el, target['~exists']);
    }
    const running = el._livelyAnim;
    const animProps = [...new Set([...props, ...(running ? el._livelyAnimProps : [])])].filter((p) => p[0] !== '@' && p[0] !== '~' && !DISCRETE.has(p));
    const cs = getComputedStyle(el);
    const from = {};
    for (const p of animProps) from[p] = cs.getPropertyValue(p);
    if (running) running.cancel();
    for (const p of props) setInline(el, p, target[p]);
    const cs2 = getComputedStyle(el);
    const a = {};
    const b = {};
    const moving = [];
    for (const p of animProps) {
      const to = cs2.getPropertyValue(p);
      if (to !== from[p]) {
        a[camel(p)] = from[p];
        b[camel(p)] = to;
        moving.push(p);
      }
    }
    el._livelyAnim = null;
    if (moving.length) {
      el._livelyAnim = el.animate([a, b], { duration: DUR, easing: EASE });
      el._livelyAnimProps = moving;
      el._livelyAnim.onfinish = () => { el._livelyAnim = null; };
    }
  }

  let rendered = {};

  function render(next) {
    const ids = new Set([...Object.keys(rendered), ...Object.keys(next)]);
    const jobs = [];
    const flipParents = new Set();
    for (const id of ids) {
      const el = els.get(id);
      if (!el || (!el.isConnected && !el._lvSpawn)) continue;
      const before = rendered[id] || {};
      const after = next[id] || {};
      const target = {};
      for (const p of new Set([...Object.keys(before), ...Object.keys(after)])) {
        const v = after[p] ?? orig.get(id).inline[p];
        if ((before[p] ?? orig.get(id).inline[p]) !== v) {
          target[p] = v;
          if (LAYOUT.has(p)) flipParents.add(p === 'order' ? el.parentElement : el);
          if (SELF_LAYOUT.has(p)) flipParents.add(el.parentElement);
        }
      }
      if (Object.keys(target).length) jobs.push([el, target]);
    }
    // FLIP children of anything whose layout flips (order, columns, direction)
    const flipped = [];
    for (const parent of flipParents) {
      if (parent) for (const child of parent.children) flipped.push([child, child.getBoundingClientRect()]);
    }
    for (const [el, target] of jobs) morph(el, target);
    for (const [child, first] of flipped) {
      const last = child.getBoundingClientRect();
      if (!last.width || !last.height) continue;
      const dx = first.left + first.width / 2 - (last.left + last.width / 2);
      const dy = first.top + first.height / 2 - (last.top + last.height / 2);
      const sx = first.width / last.width;
      const sy = first.height / last.height;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) continue;
      child.animate(
        [{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transform: 'none' }],
        { duration: DUR, easing: EASE, composite: 'add' },
      );
    }
    rendered = clone(next);
  }

  function replay() {
    for (const el of els.values()) {
      for (const a of el.getAnimations()) {
        if (a.animationName && a.animationName.startsWith('lv-')) { a.cancel(); a.play(); }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Colour helpers

  function rgba(str) {
    const m = String(str).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r, g, b, a };
  }
  function hexRgb(hex) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return { r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  const toRgb = (c) => (typeof c === 'string' ? (c[0] === '#' ? hexRgb(c) : rgba(c)) : c);
  const css = ({ r, g, b }, a = 1) => (a === 1 ? `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})` : `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a})`);
  const mix = (c1, c2, t) => ({ r: c1.r + (c2.r - c1.r) * t, g: c1.g + (c2.g - c1.g) * t, b: c1.b + (c2.b - c1.b) * t });
  const WHITE = { r: 255, g: 255, b: 255 };
  const BLACK = { r: 0, g: 0, b: 0 };
  const luminance = ({ r, g, b }) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  function hueShift(c, deg) {
    const { r, g, b } = toRgb(c);
    const [R, G, B] = [r / 255, g / 255, b / 255];
    const max = Math.max(R, G, B);
    const min = Math.min(R, G, B);
    const l = (max + min) / 2;
    const d = max - min;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    let h = !d ? 0 : max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
    h = (h * 60 + deg + 360) % 360;
    const C = (1 - Math.abs(2 * l - 1)) * s;
    const X = C * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - C / 2;
    const [r1, g1, b1] = h < 60 ? [C, X, 0] : h < 120 ? [X, C, 0] : h < 180 ? [0, C, X] : h < 240 ? [0, X, C] : h < 300 ? [X, 0, C] : [C, 0, X];
    return { r: (r1 + m) * 255, g: (g1 + m) * 255, b: (b1 + m) * 255 };
  }

  const hasBg = (st, el) => (rgba(get(st, el, 'background-color'))?.a || 0) > 0.05 || get(st, el, 'background-image') !== 'none';
  function isDark(st, el) {
    const c = rgba(get(st, el, 'background-color'));
    return c && c.a > 0.3 ? luminance(c) < 0.45 : false;
  }
  // The colour showing behind an element: the nearest ancestor with a solid background
  function backdropOf(el) {
    for (let n = el.parentElement; n; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0.5) return c;
    }
    return WHITE;
  }

  const COLORS = {
    red: '#ef4444', orange: '#f97316', amber: '#f59e0b', yellow: '#facc15', lime: '#84cc16', green: '#22c55e',
    emerald: '#10b981', teal: '#14b8a6', cyan: '#06b6d4', sky: '#0ea5e9', blue: '#3b82f6', indigo: '#6366f1',
    violet: '#8b5cf6', purple: '#a855f7', magenta: '#d946ef', pink: '#ec4899', rose: '#f43f5e', coral: '#ff7f6e',
    peach: '#ffb38a', lavender: '#c4b5fd', mint: '#6ee7b7', gold: '#eab308', brown: '#92400e', maroon: '#7f1d1d',
    olive: '#65a30d', navy: '#1e3a8a', slate: '#64748b', gray: '#9ca3af', grey: '#9ca3af', charcoal: '#334155',
    cream: '#fdf6e3', beige: '#e8dcc4', sand: '#e7d3a7', plum: '#7e22ce',
  };
  const SHADES = { light: [WHITE, 0.45], lighter: [WHITE, 0.45], pale: [WHITE, 0.6], pastel: [WHITE, 0.55], soft: [WHITE, 0.35], dark: [BLACK, 0.35], darker: [BLACK, 0.35], deep: [BLACK, 0.45] };
  function colorValue(name, shade) {
    const base = COLORS[name] || name;
    if (!shade || !SHADES[shade] || base[0] !== '#') return base;
    const [toward, t] = SHADES[shade];
    return css(mix(hexRgb(base), toward, t));
  }

  // ---------------------------------------------------------------------------
  // Operations. The library and the LLM both speak in these.

  const descendants = (el) => [...el.querySelectorAll('*')].slice(0, 400);
  const MEDIA = new Set(['IMG', 'SVG', 'VIDEO', 'CANVAS', 'svg']);

  function isBoxy(el) {
    if (el.dataset.livelyName) return true;
    if (/^(BUTTON|A|IMG|SVG|INPUT|TEXTAREA|SELECT|H[1-6]|P|LI|ARTICLE|SECTION|NAV|HEADER|FOOTER|ASIDE|MAIN|FORM|VIDEO|FIGURE|TABLE)$/i.test(el.tagName)) return true;
    const cs = getComputedStyle(el);
    return (rgba(cs.backgroundColor)?.a || 0) > 0.05 || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none' || num(cs.borderTopWidth) > 0;
  }

  // Visual presets on a transparent container (e.g. "the cards") go to its boxy children instead.
  function surfaces(st, el) {
    const cs = getComputedStyle(el);
    const plain = !hasBg(st, el) && cs.boxShadow === 'none' && num(cs.borderTopWidth) === 0;
    if (plain) {
      const kids = [...el.children].filter((c) => hasBg(st, c) || getComputedStyle(c).boxShadow !== 'none');
      if (kids.length >= 2) return kids;
    }
    return [el];
  }

  function scale(st, el, mode, f) {
    if (mode === 'width') {
      const mw = get(st, el, 'max-width');
      if (mw && mw !== 'none') set(st, el, 'max-width', px(num(mw) * f));
      else set(st, el, 'width', px(el.getBoundingClientRect().width * f));
      return;
    }
    if (mode === 'height') {
      for (const p of ['padding-top', 'padding-bottom']) set(st, el, p, px(num(get(st, el, p)) * f));
      if (f > 1) set(st, el, 'min-height', px(Math.max(num(get(st, el, 'min-height')), el.getBoundingClientRect().height) * f));
      else if (num(get(st, el, 'min-height'))) set(st, el, 'min-height', px(num(get(st, el, 'min-height')) * f));
      return;
    }
    const nodes = mode === 'spacing' ? [el] : [el, ...descendants(el)];
    for (const n of nodes) {
      if (mode !== 'spacing') set(st, n, 'font-size', px(num(get(st, n, 'font-size')) * f));
      if (mode === 'text') continue;
      for (const p of BOX('padding')) {
        const v = num(get(st, n, p));
        if (v > 0) set(st, n, p, px(v * f));
      }
      if (/flex|grid/.test(getComputedStyle(n).display)) {
        for (const p of ['row-gap', 'column-gap']) {
          const v = num(get(st, n, p));
          if (v > 0) set(st, n, p, px(v * f));
        }
      }
      if (mode !== 'all') continue;
      for (const p of CORNERS) {
        const v = num(get(st, n, p));
        if (v > 0 && v < 500) set(st, n, p, px(v * f));
      }
      const leaf = n !== el && !n.children.length && !n.textContent.trim();
      if (leaf || MEDIA.has(n.tagName)) {
        for (const p of ['width', 'height']) {
          const v = num(get(st, n, p));
          if (v > 0) set(st, n, p, px(v * f));
        }
      }
    }
    if (mode === 'all') {
      const mw = get(st, el, 'max-width');
      if (mw && mw !== 'none') set(st, el, 'max-width', px(num(mw) * f));
    }
  }

  function retext(st, el, main, muted) {
    set(st, el, 'color', main);
    const base = getComputedStyle(el).color;
    for (const d of descendants(el)) {
      const control = d.closest('button, a, input');
      if (control && control !== el && hasBg(st, control)) continue;
      if (hasBg(st, d)) continue;
      if (!d.textContent.trim()) continue;
      set(st, d, 'color', getComputedStyle(d).color === base ? main : muted);
    }
  }
  // Keep text readable after a background change
  function fitText(st, el, bg) {
    const fg = rgba(getComputedStyle(el).color);
    if (fg && Math.abs(luminance(fg) - luminance(bg)) > 0.4) return;
    if (luminance(bg) > 0.55) retext(st, el, '#1d1b2e', '#5b5870');
    else retext(st, el, '#f4f2ff', '#c3bfd8');
  }

  const textTargets = (el) => (/^H[1-6]$/.test(el.tagName) || !el.children.length ? [el] : [...el.querySelectorAll('h1, h2, h3')].slice(0, 6));
  const shadowOf = (each) => (st, el) => { for (const s of surfaces(st, el)) set(st, s, 'box-shadow', each); };
  const filter = (value) => (st, el) => set(st, el, 'filter', value);
  const style = (props) => (st, el) => { for (const [p, v] of Object.entries(props)) set(st, el, p, v); };

  const PRESETS = {
    // Surfaces
    glass(st, el) {
      for (const s of surfaces(st, el)) {
        const dark = isDark(st, s);
        set(st, s, 'background-color', dark ? 'rgba(24, 22, 40, 0.38)' : 'rgba(255, 255, 255, 0.24)');
        set(st, s, 'background-image', 'none');
        set(st, s, 'backdrop-filter', 'blur(22px) saturate(170%)');
        set(st, s, 'border', `1px solid ${dark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.6)'}`);
        set(st, s, 'box-shadow', `0 12px 32px rgba(20, 16, 50, ${dark ? 0.35 : 0.16}), inset 0 1px 0 rgba(255, 255, 255, ${dark ? 0.18 : 0.7})`);
      }
    },
    neumorphic(st, el, op, inset = false) {
      for (const s of surfaces(st, el)) {
        const base = backdropOf(s);
        const darkSide = css(mix(base, BLACK, 0.16));
        const lightSide = css(mix(base, WHITE, 0.6));
        set(st, s, 'background-color', css(base));
        set(st, s, 'background-image', 'none');
        set(st, s, 'backdrop-filter', 'none');
        set(st, s, 'border-width', '0px');
        set(st, s, 'box-shadow', inset
          ? `inset 7px 7px 14px ${darkSide}, inset -7px -7px 14px ${lightSide}`
          : `9px 9px 18px ${darkSide}, -9px -9px 18px ${lightSide}`);
        for (const p of CORNERS) set(st, s, p, px(Math.max(num(get(st, s, p)), 18)));
        fitText(st, s, base);
      }
    },
    pressed(st, el, op) { PRESETS.neumorphic(st, el, op, true); },
    clay(st, el) {
      for (const s of surfaces(st, el)) {
        const bg = rgba(get(st, s, 'background-color'));
        const base = bg && bg.a > 0.3 ? mix(bg, WHITE, 0.15) : { r: 236, g: 228, b: 255 };
        set(st, s, 'background-color', css(base));
        set(st, s, 'background-image', 'none');
        set(st, s, 'border-width', '0px');
        set(st, s, 'box-shadow', `0 14px 28px rgba(20, 16, 50, 0.16), inset -8px -8px 16px ${css(mix(base, BLACK, 0.1))}, inset 8px 8px 16px rgba(255, 255, 255, 0.75)`);
        set(st, s, 'border-radius', '28px');
        fitText(st, s, base);
      }
    },
    brutal(st, el) {
      for (const s of surfaces(st, el)) {
        set(st, s, 'border', '3px solid #111111');
        set(st, s, 'box-shadow', '6px 6px 0 #111111');
        set(st, s, 'border-radius', '6px');
        set(st, s, 'backdrop-filter', 'none');
        if (!hasBg(st, s) || isDark(st, s)) { set(st, s, 'background-color', '#fff4c2'); fitText(st, s, hexRgb('#fff4c2')); }
      }
    },
    material(st, el) {
      for (const s of surfaces(st, el)) {
        set(st, s, 'box-shadow', '0 2px 4px rgba(0, 0, 0, 0.14), 0 6px 14px rgba(0, 0, 0, 0.12)');
        set(st, s, 'border-radius', '12px');
        set(st, s, 'border-width', '0px');
      }
    },
    minimal(st, el) {
      for (const s of surfaces(st, el)) {
        set(st, s, 'box-shadow', 'none');
        set(st, s, 'backdrop-filter', 'none');
        set(st, s, 'border', `1px solid ${isDark(st, s) ? 'rgba(255, 255, 255, 0.12)' : 'rgba(29, 27, 46, 0.1)'}`);
        set(st, s, 'border-radius', '10px');
      }
    },
    skeuo(st, el) {
      for (const s of surfaces(st, el)) {
        set(st, s, 'background-image', 'linear-gradient(180deg, rgba(255, 255, 255, 0.35), rgba(0, 0, 0, 0.06))');
        set(st, s, 'border', '1px solid rgba(0, 0, 0, 0.18)');
        set(st, s, 'box-shadow', '0 2px 4px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.6)');
      }
    },
    neon(st, el, op = {}) {
      const c = toRgb(colorValue(op.value || 'violet'));
      for (const s of surfaces(st, el)) {
        set(st, s, 'border', `1px solid ${css(c)}`);
        set(st, s, 'box-shadow', `0 0 0 1px ${css(c, 0.6)}, 0 0 18px ${css(c, 0.7)}, 0 0 44px ${css(c, 0.35)}`);
        set(st, s, 'text-shadow', `0 0 10px ${css(c, 0.8)}`);
      }
    },
    gradient(st, el, op = {}) {
      const from = toRgb(colorValue(op.value || 'violet'));
      const to = hueShift(from, op.value ? 45 : 150);
      for (const s of surfaces(st, el)) {
        set(st, s, 'background-image', `linear-gradient(135deg, ${css(from)}, ${css(to)})`);
        fitText(st, s, mix(from, to, 0.5));
      }
    },
    'animated-gradient'(st, el, op = {}) {
      const from = toRgb(colorValue(op.value || 'violet'));
      for (const s of surfaces(st, el)) {
        set(st, s, 'background-image', `linear-gradient(120deg, ${css(from)}, ${css(hueShift(from, 60))}, ${css(hueShift(from, 140))}, ${css(from)})`);
        set(st, s, 'background-size', '300% 300%');
        animate(st, s, 'gradient-shift');
        fitText(st, s, hueShift(from, 60));
      }
    },
    'gradient-text'(st, el, op = {}) {
      const from = toRgb(colorValue(op.value || 'violet'));
      for (const t of textTargets(el)) {
        set(st, t, 'background-image', `linear-gradient(90deg, ${css(from)}, ${css(hueShift(from, 70))})`);
        set(st, t, 'background-clip', 'text');
        set(st, t, 'color', 'transparent');
      }
    },
    // Shadow & depth
    elevated: shadowOf('0 18px 40px rgba(20, 16, 50, 0.22)'),
    subtle: shadowOf('0 1px 4px rgba(20, 16, 50, 0.10)'),
    flat: shadowOf('none'),
    'inner-shadow': shadowOf('inset 0 2px 10px rgba(20, 16, 50, 0.2)'),
    'hard-shadow': shadowOf('6px 6px 0 rgba(20, 16, 50, 0.9)'),
    glow(st, el, op = {}) {
      const c = toRgb(colorValue(op.value || 'violet'));
      for (const s of surfaces(st, el)) set(st, s, 'box-shadow', `0 0 0 1px ${css(c, 0.4)}, 0 0 32px ${css(c, 0.55)}`);
    },
    pop(st, el) { PRESETS.elevated(st, el); set(st, el, 'filter', 'saturate(1.2)'); },
    // Shape
    rounder(st, el) {
      for (const s of surfaces(st, el)) {
        for (const p of CORNERS) {
          const v = num(get(st, s, p));
          set(st, s, p, px(v ? Math.min(Math.max(v * 1.6, v + 6), 999) : 12));
        }
      }
    },
    sharper(st, el) {
      for (const s of surfaces(st, el)) {
        for (const p of CORNERS) {
          const v = num(get(st, s, p)) * 0.35;
          set(st, s, p, px(v < 2 ? 0 : v));
        }
      }
    },
    pill(st, el) { for (const s of surfaces(st, el)) set(st, s, 'border-radius', '999px'); },
    circle(st, el) {
      set(st, el, 'border-radius', '50%');
      if (el.getBoundingClientRect().width < 240) set(st, el, 'aspect-ratio', '1');
    },
    tilt: style({ rotate: '-2deg' }),
    straight: style({ rotate: '0deg' }),
    outline(st, el) {
      for (const s of surfaces(st, el)) set(st, s, 'border', `1px solid ${isDark(st, s) ? 'rgba(255, 255, 255, 0.25)' : 'rgba(29, 27, 46, 0.16)'}`);
    },
    'thick-border'(st, el) { for (const s of surfaces(st, el)) set(st, s, 'border', `3px solid ${isDark(st, s) ? 'rgba(255, 255, 255, 0.6)' : '#1d1b2e'}`); },
    dashed(st, el) { for (const s of surfaces(st, el)) { set(st, s, 'border-style', 'dashed'); if (!num(getComputedStyle(s).borderTopWidth)) set(st, s, 'border', '2px dashed rgba(29, 27, 46, 0.3)'); } },
    dotted(st, el) { for (const s of surfaces(st, el)) { set(st, s, 'border-style', 'dotted'); if (!num(getComputedStyle(s).borderTopWidth)) set(st, s, 'border', '2px dotted rgba(29, 27, 46, 0.3)'); } },
    noborder(st, el) { for (const s of surfaces(st, el)) set(st, s, 'border-width', '0px'); },
    // Theme
    dark(st, el) {
      for (const s of surfaces(st, el)) {
        set(st, s, 'background-color', '#17151f');
        set(st, s, 'background-image', 'none');
        retext(st, s, '#f4f2ff', '#b9b5cf');
      }
    },
    light(st, el) {
      for (const s of surfaces(st, el)) {
        set(st, s, 'background-color', '#ffffff');
        set(st, s, 'background-image', 'none');
        retext(st, s, '#1d1b2e', '#5b5870');
      }
    },
    'high-contrast'(st, el) {
      for (const s of surfaces(st, el)) {
        const dark = isDark(st, s);
        set(st, s, 'background-color', dark ? '#000000' : '#ffffff');
        retext(st, s, dark ? '#ffffff' : '#000000', dark ? '#e5e5e5' : '#1a1a1a');
        set(st, s, 'border', `2px solid ${dark ? '#ffffff' : '#000000'}`);
      }
    },
    primary(st, el) { set(st, el, 'background-color', ACCENT); set(st, el, 'background-image', 'none'); set(st, el, 'color', '#ffffff'); set(st, el, 'border-width', '0px'); },
    secondary(st, el) { set(st, el, 'background-color', 'rgba(139, 108, 255, 0.14)'); set(st, el, 'background-image', 'none'); set(st, el, 'color', '#5b3fd6'); set(st, el, 'border-width', '0px'); },
    ghost(st, el) {
      const fg = isDark(st, el.parentElement || el) ? '#ffffff' : '#1d1b2e';
      set(st, el, 'background-color', 'rgba(0, 0, 0, 0)');
      set(st, el, 'background-image', 'none');
      set(st, el, 'border', `1.5px solid ${fg === '#ffffff' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(29, 27, 46, 0.3)'}`);
      set(st, el, 'color', fg);
      set(st, el, 'box-shadow', 'none');
    },
    // Effects
    grayscale: filter('grayscale(1)'),
    blur: filter('blur(3px)'),
    'no-filter': filter('none'),
    vibrant: filter('saturate(1.35)'),
    muted: filter('saturate(0.6)'),
    brighter: filter('brightness(1.1)'),
    dimmer: filter('brightness(0.88)'),
    contrast: filter('contrast(1.2)'),
    faded: style({ opacity: '0.6' }),
    opaque: style({ opacity: '1' }),
    transition: style({ transition: 'all .3s cubic-bezier(.2, .8, .2, 1)' }),
    sticky: style({ position: 'sticky', top: '12px', 'z-index': '50' }),
    'full-height': style({ 'min-height': '100vh' }),
    // Typography
    bold: style({ 'font-weight': '700' }),
    regular: style({ 'font-weight': '400' }),
    italic: style({ 'font-style': 'italic' }),
    upright: style({ 'font-style': 'normal' }),
    uppercase(st, el) { set(st, el, 'text-transform', 'uppercase'); set(st, el, 'letter-spacing', px(num(get(st, el, 'font-size')) * 0.06)); },
    lowercase: style({ 'text-transform': 'lowercase' }),
    capitalize: style({ 'text-transform': 'capitalize' }),
    'normal-case': style({ 'text-transform': 'none' }),
    underline: style({ 'text-decoration': 'underline', 'text-underline-offset': '4px' }),
    'no-underline': style({ 'text-decoration': 'none' }),
    'tracking-wide'(st, el) { set(st, el, 'letter-spacing', px(num(get(st, el, 'letter-spacing')) + num(get(st, el, 'font-size')) * 0.04)); },
    'tracking-tight'(st, el) { set(st, el, 'letter-spacing', px(num(get(st, el, 'letter-spacing')) - num(get(st, el, 'font-size')) * 0.03)); },
    'leading-loose'(st, el) { const lh = get(st, el, 'line-height'); set(st, el, 'line-height', px((lh === 'normal' ? num(get(st, el, 'font-size')) * 1.25 : num(lh)) * 1.25)); },
    'leading-tight'(st, el) { const lh = get(st, el, 'line-height'); set(st, el, 'line-height', px((lh === 'normal' ? num(get(st, el, 'font-size')) * 1.25 : num(lh)) * 0.86)); },
    serif: style({ 'font-family': 'Georgia, "Iowan Old Style", "Times New Roman", serif' }),
    sans: style({ 'font-family': 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif' }),
    mono: style({ 'font-family': 'ui-monospace, "SF Mono", Menlo, Consolas, monospace' }),
    'rounded-font': style({ 'font-family': 'ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif' }),
    'text-shadow': style({ 'text-shadow': '0 2px 12px rgba(0, 0, 0, 0.25)' }),
    'no-text-shadow': style({ 'text-shadow': 'none' }),
    // Layout
    // "Center it": the element moves to the middle of what holds it, and its content centres too
    center(st, el) {
      if (el === root() || el === document.body) return centerPage(st, false);
      centerContent(st, el, false);
      centerSelf(st, el);
    },
    // "Center it on the screen": the middle of the viewport, both ways
    'center-screen'(st, el) {
      const r = root();
      if (el === r || el === document.body) return centerPage(st, true);
      centerContent(st, el, false);
      centerSelf(st, el);
      // Wrappers narrower than what holds them centre too, so it lands mid-screen however deep it is
      for (let n = el.parentElement; n && n !== r && n !== document.body; n = n.parentElement) {
        const p = n.parentElement;
        if (p && n.getBoundingClientRect().width < p.getBoundingClientRect().width - 2) centerSelf(st, n);
      }
      // The page centres up/down only: its full-width sections keep their width
      if (!/flex/.test(getComputedStyle(r).display)) { set(st, r, 'display', 'flex'); set(st, r, 'flex-direction', 'column'); }
      if (/column/.test(get(st, r, 'flex-direction'))) set(st, r, 'justify-content', 'center');
      set(st, r, 'min-height', '100vh');
    },
    left(st, el) {
      set(st, el, 'text-align', 'left');
      if (/flex|grid/.test(getComputedStyle(el).display)) set(st, el, 'justify-content', 'flex-start');
    },
    right(st, el) {
      set(st, el, 'text-align', 'right');
      if (/flex|grid/.test(getComputedStyle(el).display)) set(st, el, 'justify-content', 'flex-end');
    },
    'space-between'(st, el) {
      if (!/flex/.test(getComputedStyle(el).display)) set(st, el, 'display', 'flex');
      set(st, el, 'justify-content', 'space-between');
      set(st, el, 'align-items', 'center');
    },
    wrap(st, el) {
      if (!/flex/.test(getComputedStyle(el).display)) set(st, el, 'display', 'flex');
      set(st, el, 'flex-wrap', 'wrap');
    },
    hide(st, el) {
      set(st, el, 'opacity', '0');
      set(st, el, 'transform', 'scale(0.96)');
      set(st, el, 'height', '0px');
      for (const p of ['padding-top', 'padding-bottom', 'margin-top', 'margin-bottom', 'border-top-width', 'border-bottom-width']) set(st, el, p, '0px');
      set(st, el, 'overflow', 'hidden');
      set(st, el, 'pointer-events', 'none');
    },
  };
  // Centre an element's content. With vertical, it fills the viewport height and centres up/down too.
  function centerContent(st, el, vertical) {
    set(st, el, 'text-align', 'center');
    const disp = getComputedStyle(el).display;
    if (/grid/.test(disp)) {
      set(st, el, 'justify-content', 'center');
      set(st, el, 'justify-items', 'center');
      set(st, el, 'align-content', 'center');
    } else if (/flex/.test(disp) || vertical) {
      if (!/flex/.test(disp)) { set(st, el, 'display', 'flex'); set(st, el, 'flex-direction', 'column'); }
      set(st, el, 'justify-content', 'center');
      set(st, el, 'align-items', 'center');
    }
    if (vertical) set(st, el, 'min-height', '100vh');
  }

  // The whole screen: what's on it moves to the middle. Full-width sections keep their width
  // (they're already centred); anything narrower moves to the middle; with vertical, up/down too.
  function centerPage(st, vertical) {
    const r = root();
    set(st, r, 'text-align', 'center');
    if (!/flex/.test(getComputedStyle(r).display)) { set(st, r, 'display', 'flex'); set(st, r, 'flex-direction', 'column'); }
    const rw = r.getBoundingClientRect().width;
    const shown = (n) => n && !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|LINK)$/.test(n.tagName) && !n.closest('[data-lively-ui]') && !n.hasAttribute('data-lv-preview') && n.getBoundingClientRect().height > 0;
    for (let kid of r.children) {
      if (!shown(kid)) continue;
      // Full-width wrappers holding one thing: look inside for what actually sits off to one side
      for (let d = 0; d < 4 && kid.getBoundingClientRect().width >= rw - 2 && kid.children.length === 1 && shown(kid.firstElementChild); d++) kid = kid.firstElementChild;
      if (kid.getBoundingClientRect().width < rw - 2) centerSelf(st, kid);
    }
    if (vertical) {
      if (/column/.test(get(st, r, 'flex-direction'))) set(st, r, 'justify-content', 'center');
      else set(st, r, 'align-items', 'center');
      set(st, r, 'min-height', '100vh');
    }
  }

  // Centre an element within its parent, whatever layout the parent uses
  function centerSelf(st, el) {
    const parent = el.parentElement;
    if (!parent) return;
    const pcs = getComputedStyle(parent);
    if (/flex/.test(pcs.display)) {
      if (/column/.test(pcs.flexDirection)) set(st, el, 'align-self', 'center');
      else { set(st, el, 'margin-left', 'auto'); set(st, el, 'margin-right', 'auto'); set(st, el, 'align-self', 'center'); }
    } else if (/grid/.test(pcs.display)) {
      set(st, el, 'justify-self', 'center');
      set(st, el, 'align-self', 'center');
    } else {
      set(st, el, 'margin-left', 'auto');
      set(st, el, 'margin-right', 'auto');
    }
    // A block that already fills its parent has nowhere to move: shrink it to its content
    const r = el.getBoundingClientRect();
    const pr = parent.getBoundingClientRect();
    if (getComputedStyle(el).display === 'block' && pr.width && r.width >= pr.width - 2) {
      set(st, el, 'width', 'fit-content');
      set(st, el, 'max-width', '100%');
    }
  }

  const HIDE_PROPS = ['opacity', 'transform', 'height', 'padding-top', 'padding-bottom', 'margin-top', 'margin-bottom', 'border-top-width', 'border-bottom-width', 'overflow', 'pointer-events'];

  function show(st, el) {
    const targets = el ? [el] : Object.keys(st).filter((id) => st[id].opacity === '0').map((id) => els.get(id));
    for (const t of targets) if (t) unset(st, t, HIDE_PROPS);
  }

  function clear(st, el) {
    for (const n of [el, ...descendants(el)]) delete st[idOf(n)];
  }

  function color(st, el, value, part, shade) {
    const c = colorValue(value, shade);
    if (part === 'gradient') return PRESETS.gradient(st, el, { value: c });
    if (part === 'shadow') return PRESETS.glow(st, el, { value: c });
    for (const s of part === 'text' ? [el] : surfaces(st, el)) {
      if (part === 'border') {
        set(st, s, 'border-color', c);
        if (!num(getComputedStyle(s).borderTopWidth)) { set(st, s, 'border-width', '2px'); set(st, s, 'border-style', 'solid'); }
      } else if (part === 'text' || (part === 'auto' && !hasBg(st, s))) {
        set(st, s, 'color', c);
      } else {
        set(st, s, 'background-color', c);
        set(st, s, 'background-image', 'none');
        const rgb = toRgb(c);
        if (rgb) set(st, s, 'color', luminance(rgb) > 0.6 ? '#1d1b2e' : '#ffffff');
      }
    }
  }

  function animate(st, el, name, stagger) {
    if (name === 'none') {
      for (const n of [el, ...el.children]) unset(st, n, ANIM_PROPS);
      return;
    }
    if (ANIMS[name]) runAnim(st, el, `lv-${name}`, ANIMS[name], stagger);
  }

  function runAnim(st, el, kfName, a, stagger) {
    const kids = [...el.children].filter((c) => isBoxy(c));
    const targets = stagger && kids.length >= 2 ? kids : [el];
    targets.forEach((t, i) => {
      set(st, t, 'animation-name', kfName);
      set(st, t, 'animation-duration', a.dur);
      set(st, t, 'animation-timing-function', a.ease);
      set(st, t, 'animation-iteration-count', a.iter);
      set(st, t, 'animation-fill-mode', 'both');
      set(st, t, 'animation-delay', targets.length > 1 ? `${i * 0.09}s` : '0s');
    });
  }

  function speed(st, el, factor) {
    for (const n of [el, ...el.children]) {
      const d = st[idOf(n)]?.['animation-duration'];
      if (d) set(st, n, 'animation-duration', `${Math.round(num(d) * factor * 100) / 100}s`);
    }
    fxTune(st, el, '--lv-fx-speed', factor);
  }

  function fx(st, el, name, props) {
    if (name === 'none') {
      for (const n of [el, ...el.children]) {
        set(st, n, '@fx', '');
        unset(st, n, Object.keys(st[idOf(n)] || {}).filter((p) => p.startsWith('--lv-')));
      }
      return;
    }
    const def = FX[name];
    if (!def) return;
    const kids = [...el.children].filter((c) => isBoxy(c));
    for (const t of def.target === 'children' && kids.length ? kids : [el]) {
      const now = (get(st, t, '@fx') || '').split(' ').filter(Boolean);
      if (!now.includes(name)) now.push(name);
      set(st, t, '@fx', now.join(' '));
      set(st, t, '--lv-fx-in', '1');
      for (const { prop, value } of props || []) if (prop.startsWith('--lv-')) set(st, t, prop, value);
    }
  }

  // Take one effect off the element (and anything inside it), leaving its other effects alone
  function unfx(st, el, name) {
    for (const n of [el, ...descendants(el)]) {
      if (!n.hasAttribute('data-lv-fx') && !st[n.dataset.livelyId]?.['@fx']) continue;
      const now = (get(st, n, '@fx') || '').split(' ').filter(Boolean);
      if (!now.includes(name)) continue;
      const rest = now.filter((x) => x !== name);
      set(st, n, '@fx', rest.join(' '));
      unset(st, n, rest.length ? Object.keys(FX[name]?.vars || {}) : Object.keys(st[idOf(n)] || {}).filter((p) => p.startsWith('--lv-')));
    }
  }

  // Scale a shared effect variable (strength, speed) on the element and its children
  function fxTune(st, el, prop, factor) {
    for (const n of [el, ...el.children]) {
      if (!get(st, n, '@fx')) continue;
      const v = Math.min(4, Math.max(0.2, (num(get(st, n, prop)) || 1) * factor));
      set(st, n, prop, String(Math.round(v * 100) / 100));
    }
  }

  function hover(st, el, name) {
    for (const s of name === 'underline' ? [el] : surfaces(st, el)) {
      if (name === 'none') { set(st, s, '@hover', ''); continue; }
      if (!HOVERS[name]) continue;
      const now = (get(st, s, '@hover') || '').split(' ').filter(Boolean);
      if (!now.includes(name)) now.push(name);
      set(st, s, '@hover', now.join(' '));
    }
  }

  function move(st, el, to) {
    const parent = el.parentElement;
    if (!parent) return;
    if (!/flex|grid/.test(getComputedStyle(parent).display)) {
      set(st, parent, 'display', 'flex');
      set(st, parent, 'flex-direction', 'column');
    }
    const sibs = [...parent.children].filter((c) => getComputedStyle(c).position !== 'absolute');
    const list = sibs
      .map((c, i) => ({ c, i, o: num(get(st, c, 'order')) }))
      .sort((a, b) => a.o - b.o || a.i - b.i)
      .map((x) => x.c);
    const i = list.indexOf(el);
    if (i < 0) return;
    list.splice(i, 1);
    const j = { top: 0, first: 0, start: 0, bottom: list.length, last: list.length, end: list.length, up: Math.max(0, i - 1), down: Math.min(list.length, i + 1) }[to] ?? i;
    list.splice(j, 0, el);
    list.forEach((c, k) => set(st, c, 'order', String(k)));
  }

  function layout(st, el, columns, direction) {
    const disp = getComputedStyle(el).display;
    const kids = el.children.length || 1;
    if (direction === 'reverse') {
      const dir = get(st, el, 'flex-direction');
      if (!/flex/.test(disp)) set(st, el, 'display', 'flex');
      set(st, el, 'flex-direction', dir.includes('reverse') ? dir.replace('-reverse', '') : `${/flex/.test(disp) ? dir : 'row'}-reverse`);
      return;
    }
    if (direction) columns = direction === 'row' ? kids : 1;
    if (/flex/.test(disp)) {
      set(st, el, 'flex-direction', columns === 1 ? 'column' : 'row');
      set(st, el, 'flex-wrap', columns === 1 || columns >= kids ? 'nowrap' : 'wrap');
    } else {
      if (!/grid/.test(disp)) set(st, el, 'display', 'grid');
      set(st, el, 'grid-template-columns', `repeat(${columns}, minmax(0, 1fr))`);
    }
  }

  // ---------------------------------------------------------------------------
  // Content: rewriting text, adding new elements, and custom animations. These live in the
  // state like styles (~text, ~exists), so undo, preview and "flash it out" all just work.

  const ownText = (n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.data.trim());

  // The text node Lively edits: the whole element if it's a leaf, else its longest own text node
  function textNodeOf(el) {
    if (el._lvTextNode) return el._lvTextNode;
    const nodes = [...el.childNodes].filter((c) => c.nodeType === 3 && c.data.trim()).sort((a, b) => b.data.length - a.data.length);
    return (el._lvTextNode = nodes[0] || el.appendChild(document.createTextNode('')));
  }
  const textOf = (el) => (el.children.length ? textNodeOf(el).data : el.textContent);

  function setText(el, v) {
    v ??= '';
    if (textOf(el) === v) return;
    if (el.children.length) textNodeOf(el).data = v;
    else el.textContent = v;
    if (el.isConnected && !REDUCED) el.animate([{ opacity: 0, filter: 'blur(4px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 380, easing: EASE });
  }

  // Every element under el that holds visible text of its own
  function copyTargets(el) {
    if (ownText(el)) return [el];
    return [...el.querySelectorAll('*')].filter((n) => ownText(n) && !n.closest('script, style, [data-lively-ui]') && n.getClientRects().length).slice(0, 300);
  }

  // Speech comes in lower case: follow the casing of the text it replaces
  function matchCase(old, value) {
    const o = old.trim();
    if (o.length > 1 && o === o.toUpperCase() && /[A-Z]/.test(o)) return value.toUpperCase();
    if (/^[A-Z]/.test(o) && /^[a-z]/.test(value)) return value[0].toUpperCase() + value.slice(1);
    return value;
  }

  function retext(st, el, value, find) {
    if (value == null) return;
    const list = copyTargets(el);
    if (find) {
      const re = new RegExp(escapeRe(find.trim()), 'gi');
      for (const t of list) {
        const cur = get(st, t, '~text');
        if (cur.search(re) >= 0) set(st, t, '~text', cur.replace(re, (m) => matchCase(m, value)));
      }
      return;
    }
    const t = list.find((n) => /^H[1-6]$/.test(n.tagName)) || list[0];
    if (!t) return;
    const [, lead, body, trail] = get(st, t, '~text').match(/^(\s*)([\s\S]*?)(\s*)$/);
    set(st, t, '~text', lead + matchCase(body, value) + trail);
  }

  // New elements. `like` borrows the classes of a matching element nearby so it fits the page.
  const KINDS = {
    box: { tag: 'div', css: 'min-height: 96px; padding: 24px; border-radius: 14px; border: 1.5px dashed color-mix(in srgb, currentColor 28%, transparent); background: rgba(128, 128, 128, .08)' },
    heading: { tag: 'h2', like: 'h2, h3, h1', text: 'New heading' },
    text: { tag: 'p', like: 'p', text: 'New paragraph' },
    button: { tag: 'button', like: 'button, a[class*="btn"], a[class*="button"]', text: 'Button', css: `display: inline-block; padding: 10px 18px; border: 0; border-radius: 10px; background: ${ACCENT}; color: #fff; font: inherit; font-weight: 600; cursor: pointer` },
    link: { tag: 'a', like: 'a[href]', text: 'Link', attrs: { href: '#' } },
    divider: { tag: 'hr', css: 'border: 0; border-top: 1px solid color-mix(in srgb, currentColor 18%, transparent); margin: 24px 0; width: 100%' },
    image: { tag: 'div', css: 'aspect-ratio: 16 / 9; border-radius: 14px; background: linear-gradient(135deg, color-mix(in srgb, currentColor 10%, transparent), color-mix(in srgb, currentColor 3%, transparent))', attrs: { role: 'img', 'aria-label': 'Image placeholder' } },
    spacer: { tag: 'div', css: 'height: 48px' },
  };
  const CONTAINER = /^(BODY|MAIN|SECTION|ARTICLE|HEADER|FOOTER|FORM|ASIDE|NAV)$/;
  const spawnCache = new Map();
  let spawnSeq = {};
  let lastSpawned = null;

  // Selectors are in order of preference: an h2 nearby beats the page's h1
  function likeOf(anchor, sels) {
    for (const sel of sels.split(',')) {
      for (let n = anchor; n && n !== document.documentElement; n = n.parentElement) {
        const m = [...(n.matches(sel) ? [n] : []), ...n.querySelectorAll(sel)].find((c) => !c._lvSpawn && !c.closest('[data-lively-ui]'));
        if (m) return m;
      }
    }
    return null;
  }

  function spawn(kind, anchor) {
    const k = KINDS[kind];
    const like = k.like && likeOf(anchor, k.like);
    const node = document.createElement(like ? like.tagName : k.tag);
    node._lvSpawn = true;
    node.dataset.lvNew = kind;
    if (like) {
      node.className = [...like.classList].filter((c) => !c.startsWith('lv-')).join(' ');
      if (like.tagName === 'A') node.setAttribute('href', '#');
    } else if (k.css) node.style.cssText = k.css;
    for (const [a, v] of Object.entries(k.attrs || {})) if (!node.hasAttribute(a)) node.setAttribute(a, v);
    idOf(node);
    return node;
  }

  function insert(st, el, kind, value, where, props) {
    if (!KINDS[kind]) kind = 'box';
    if (!where) where = el === root() || CONTAINER.test(el.tagName) || (el.tagName === 'DIV' && el.children.length >= 2) ? 'inside' : 'after';
    if (el === document.body) where = where === 'start' ? 'start' : 'inside';
    // Reuse the element across live-preview rebuilds so it doesn't pop in on every word
    const slot = `${idOf(el)}|${where}|${kind}`;
    const key = `${slot}|${(spawnSeq[slot] = (spawnSeq[slot] || 0) + 1)}`;
    let node = spawnCache.get(key);
    if (!node || history[histIdx][node.dataset.livelyId]?.['~exists']) spawnCache.set(key, (node = spawn(kind, el)));
    set(st, node, '~exists', `${idOf(el)}:${where}`);
    if (KINDS[kind].text) set(st, node, '~text', value ? value[0].toUpperCase() + value.slice(1) : KINDS[kind].text);
    for (const { prop, value: v } of props || []) if (STYLE_OK.test(prop)) set(st, node, prop, v);
    return (lastSpawned = node);
  }

  // Slide siblings to their new places when an element arrives or leaves
  function flip(parent, change) {
    const kids = parent ? [...parent.children] : [];
    const first = kids.map((k) => k.getBoundingClientRect());
    change();
    if (REDUCED) return;
    kids.forEach((k, i) => {
      if (!k.isConnected) return;
      const last = k.getBoundingClientRect();
      const dx = first[i].left - last.left;
      const dy = first[i].top - last.top;
      if (Math.abs(dx) + Math.abs(dy) > 1) k.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: DUR, easing: EASE, composite: 'add' });
    });
  }

  function placeNew(el, v) {
    clearTimeout(el._lvGone);
    if (!v) {
      if (!el.isConnected || el._lvOut) return;
      el._lvAt = '';
      el._lvOut = REDUCED ? null : el.animate([{ opacity: 1 }, { opacity: 0, scale: 0.96 }], { duration: 180, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' });
      el._lvGone = setTimeout(() => { const p = el.parentElement; el._lvOut?.cancel(); el._lvOut = null; flip(p, () => el.remove()); }, REDUCED ? 0 : 180);
      return;
    }
    if (el._lvOut) { el._lvOut.cancel(); el._lvOut = null; }
    if (el.isConnected && el._lvAt === v) return;
    el._lvAt = v;
    const [anchorId, where] = v.split(':');
    const anchor = els.get(anchorId);
    const parent = !anchor?.isConnected ? root() : where === 'inside' || where === 'start' ? anchor : anchor.parentElement;
    flip(parent, () => {
      if (!anchor?.isConnected) root().append(el);
      else if (where === 'before') anchor.before(el);
      else if (where === 'inside') anchor.append(el);
      else if (where === 'start') anchor.prepend(el);
      else anchor.after(el);
    });
    if (!REDUCED) el.animate([{ opacity: 0, translate: '0 12px', scale: '.98' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: DUR, easing: EASE });
  }

  // Custom animations Claude writes: a keyframes body, checked, then injected under a hashed name
  const CUSTOM = {};
  const customStyle = document.createElement('style');
  customStyle.id = 'lively-custom-motion';
  document.head.appendChild(customStyle);

  function keyframes(st, el, body, props, stagger) {
    body = String(body || '').trim();
    if (!body || body.length > 3000 || /[<@\\]|url\s*\(|expression|javascript:/i.test(body) || !/^[^{}]*(\{[^{}]*\}[^{}]*)+$/.test(body)) return;
    let h = 7;
    for (const c of body) h = (h * 31 + c.charCodeAt(0)) | 0;
    const name = `lv-k${(h >>> 0).toString(36)}`;
    if (!CUSTOM[name]) {
      CUSTOM[name] = body;
      customStyle.textContent += `@keyframes ${name} { ${body} }\n`;
    }
    const o = Object.fromEntries((props || []).map((p) => [p.prop, p.value]));
    runAnim(st, el, name, { dur: o['animation-duration'] || '.8s', ease: o['animation-timing-function'] || EASE, iter: o['animation-iteration-count'] || '1' }, stagger);
  }

  // "add a button that says sign up below this", "change the text to Get started", "replace free with pro"
  const KIND_WORDS = { box: 'box|div|container|placeholder box|empty box|card placeholder', heading: 'heading|headline|title|subheading|subtitle', text: 'paragraph|line of text|text block|sentence|description|caption|text', button: 'button|cta button', link: 'link', divider: 'divider|separator|horizontal line|line|rule', image: 'image placeholder|image|picture|photo', spacer: 'spacer' };
  const KIND_RE = Object.values(KIND_WORDS).join('|');
  const INSERT_RE = new RegExp(`\\b(?:add|insert|put|create|make|stick|give me|i want|i need)\\s+(?:in\\s+)?(?:a|an|another|one more|some)\\s+(?:(?:new|little|small|big|large|empty|blank|simple)\\s+)*(${KIND_RE})\\b(?!\\s+(?:shadows?|colou?rs?|size|spacing|height|gradient|effects?|animations?|glow|hover|border|weight|style|transition|sections?|cards?|grid|form|bar|menu|list|table|block|panel)\\b)(.*)$`, 'i');
  const SAYS = /\b(?:that|which)?\s*(?:says|saying|reads|reading|with (?:the )?(?:text|label|words?|title)|called|labell?ed|titled|named)\s+["“']?(.+?)["”']?(?=\s+(?:and|then)\s+(?:make|turn|give|set|add|change|colou?r)\b|[.!?]?$)/i;
  const WHERE = [
    ['start', /\bat the (?:top|start|beginning) of\b/i],
    ['inside', /\b(?:inside|in here|in this|into|within|at the (?:end|bottom) of)\b/i],
    ['before', /\b(?:above|before|on top of)\b/i],
    ['after', /\b(?:below|under(?:neath)?|beneath|after|next to|beside)\b/i],
  ];
  const TRAIL_WHERE = /\s+(?:below|under(?:neath)?|beneath|after|next to|beside|above|before|inside|into|in) (?:it|this|that|here|the [\w ]{1,30})$/i;
  const SET_TEXT = /\b(?:(?:change|set|update|edit|switch)\s+(?:the\s+|this\s+|that\s+|its\s+|the\s+[a-z]+\s+)?(?:text|title|heading|headline|label|copy|wording|words|caption|button text|name)\s+(?:to say|so it says|to read|to)|(?:make|have|let)\s+(?:it|this|that|the\s+[a-z]+(?:\s+[a-z]+)?)\s+(?:say|read)|rename\s+(?:it|this|that|the\s+[a-z]+(?:\s+[a-z]+)?)(?:\s+to)?|change\s+(?:it|this|that)\s+to\s+(?:say|read)|it should (?:say|read))\s+[:"“']?(.+?)["”'.!?]?$/i;
  const REPLACE = /\b(?:replace|swap)\s+(?:the\s+word\s+)?["“']?(.+?)["”']?\s+(?:with|for)\s+["“']?(.+?)["”'.!?]?$/i;

  function contentCmd(text) {
    let m = text.match(INSERT_RE);
    if (m) {
      const kind = Object.keys(KIND_WORDS).find((k) => new RegExp(`^(?:${KIND_WORDS[k]})$`, 'i').test(m[1]));
      let rest = m[2] || '';
      const said = rest.match(SAYS);
      const value = said ? said[1].replace(TRAIL_WHERE, '').trim() : null;
      const where = WHERE.find(([, re]) => re.test(said ? rest.replace(said[1], ' ') : rest))?.[0] || null;
      rest = said ? rest.slice(said.index + said[0].length) : '';
      return { cmd: { label: `Add ${kind}${value ? ` “${value}”` : ''}`, ops: [{ op: 'insert', name: kind, value, where }] }, rest: text.slice(0, m.index) + rest };
    }
    if ((m = text.match(REPLACE))) return { cmd: { label: `Replace “${m[1]}”`, ops: [{ op: 'text', find: m[1], value: m[2] }] }, rest: text.slice(0, m.index) };
    if ((m = text.match(SET_TEXT))) return { cmd: { label: `Text → “${m[1]}”`, ops: [{ op: 'text', value: m[1] }] }, rest: text.slice(0, m.index) };
    return null;
  }

  const STYLE_OK = /^(color|background(-color|-image|-size|-clip)?|opacity|font-(size|weight|family|style)|letter-spacing|line-height|text-(align|transform|decoration|shadow)|padding(-(top|right|bottom|left))?|margin(-(top|right|bottom|left))?|(row-|column-)?gap|border(-(width|style|color|radius))?|box-shadow|backdrop-filter|filter|transform|translate|scale|rotate|(max-|min-)?(width|height)|aspect-ratio|display|flex-(direction|wrap)|justify-content|justify-items|justify-self|align-items|align-self|align-content|grid-template-columns|order|outline|position|top|z-index|transition)$/;

  function execOp(st, op, el) {
    if (op.op === 'show') return show(st, op.target ? el : null);
    if (!el) return;
    switch (op.op) {
      case 'scale': return scale(st, el, op.mode || 'all', Math.min(3, Math.max(0.3, op.factor || 1.15)));
      case 'preset': return PRESETS[op.name]?.(st, el, op);
      case 'hide': return el._lvSpawn ? set(st, el, '~exists', '') : PRESETS.hide(st, el);
      case 'text': return retext(st, el, op.value, op.find);
      case 'insert': return insert(st, el, op.name, op.value, op.where, op.props);
      case 'keyframes': return keyframes(st, el, op.value, op.props, op.stagger);
      case 'clear': return clear(st, el);
      case 'color': return color(st, el, op.value, op.part || 'auto', op.shade);
      case 'animate': return animate(st, el, op.name, op.stagger);
      case 'hover': return hover(st, el, op.name);
      case 'speed': return speed(st, el, op.factor || 1);
      case 'fx': return fx(st, el, op.name, op.props);
      case 'unfx': return unfx(st, el, op.name);
      case 'strength': return fxTune(st, el, '--lv-fx-strength', op.factor || 1);
      case 'move': return move(st, el, op.to);
      case 'layout': return layout(st, el, op.columns, op.direction);
      case 'style':
        for (const { prop, value } of op.props || []) if (STYLE_OK.test(prop)) set(st, el, prop, value);
    }
  }

  // ---------------------------------------------------------------------------
  // Targets: what the user is pointing at, or what they named.

  const root = () => document.querySelector('[data-lively-root]') || document.querySelector('main') || document.body;
  const SCREEN_AS_PLACE = /\b(?:on|in|to|of|across|within|fill(?:s|ing)?|cover(?:s|ing)?|the middle of|the cent(?:er|re) of)\s+(?:the\s+)?(?:whole\s+|entire\s+)?(?:screen|page|viewport|window)\b/g;
  const ROOT_WORDS = /\b(whole page|entire page|the page|page|whole screen|the screen|screen|everything|whole thing|the app|app)\b/;
  const TAG_NAMES = { NAV: ['nav bar', 'navbar', 'navigation', 'nav', 'menu bar', 'top bar'], HEADER: ['header', 'top bar'], FOOTER: ['footer'] };

  function regions() {
    const out = [];
    for (const el of document.querySelectorAll('[data-lively-name], nav, header, footer, [aria-label], section[id]')) {
      if (el.closest('[data-lively-ui]')) continue;
      const names = [];
      if (el.dataset.livelyName) names.push(el.dataset.livelyName);
      if (el.getAttribute('aria-label')) names.push(el.getAttribute('aria-label'));
      if (el.id) names.push(el.id.replace(/[-_]/g, ' '));
      names.push(...(TAG_NAMES[el.tagName] || []));
      for (const n of names) out.push({ name: n.toLowerCase(), el });
    }
    // The names the hover label shows ("start focus button", "today card"), so saying one finds it.
    // These only count after "the/this/that", so "add a button" isn't read as pointing at one.
    for (const el of document.querySelectorAll('button, a, h1, h2, h3, h4, h5, h6, img, section, article, li, [role="button"], div, form, ul, ol')) {
      if (out.length > 1200) break;
      if (el.closest('[data-lively-ui]') || !isBoxy(el)) continue;
      for (const name of nameOf(el).aliases) out.push({ name, el, ref: true });
    }
    // Effects by name: "the label cursor", "the custom cursor"
    for (const el of document.querySelectorAll('[data-lv-fx]')) {
      for (const tok of el.getAttribute('data-lv-fx').split(' ').filter((t) => FX[t])) {
        const d = FX[tok];
        for (const name of new Set([d.label.toLowerCase(), tok.replace(/-/g, ' '), ...(d.category === 'cursor' ? ['custom cursor', 'cursor'] : [])])) out.push({ name, el, ref: true, fx: tok });
      }
    }
    return out.sort((a, b) => b.name.length - a.name.length);
  }

  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const DET = /\b(?:the|this|that|these|those|my|our|its)\s+$/;

  // Where the text names a region: { el, start, end, ref, fx }. ref = it was "the <name>".
  function findNamedSpan(text, regionList) {
    for (const r of regionList) {
      const m = new RegExp(`\\b${escapeRe(r.name.replace(/s$/, ''))}s?\\b`).exec(text);
      if (!m) continue;
      const ref = DET.test(text.slice(0, m.index));
      if (r.ref && !ref) continue;
      return { el: r.el, start: m.index, end: m.index + m[0].length, ref, fx: r.fx };
    }
    // "Center it on the screen" / "make it fill the page" are about it, not the screen
    if (ROOT_WORDS.test(text.replace(SCREEN_AS_PLACE, ' '))) return { el: root() };
    return null;
  }
  const findNamed = (text, regionList) => findNamedSpan(text, regionList)?.el || null;

  // Parse with the words that name the target taken out, so "the primary button" or "the dark
  // section" picks a target instead of applying primary/dark. Naming an effect ("remove the
  // label cursor") turns the phrase into an edit of just that effect.
  function parseFor(text, regionList) {
    const t = ` ${text.toLowerCase()} `;
    const n = findNamedSpan(t, regionList);
    if (!n || n.start == null || !n.ref) return { ...parse(text), named: n?.el || null };
    const said = `${t.slice(0, n.start)}${n.fx ? 'effect' : 'it'}${t.slice(n.end)}`;
    const out = parse(said);
    if (n.fx) {
      for (const c of out.cmds) c.ops = c.ops?.map((o) => (o.op === 'fx' && o.name === 'none' ? { op: 'unfx', name: n.fx } : o));
      // "remove the label cursor" means the effect, never hiding the element
      if (/\b(remove|delete|get rid of|turn off|stop|disable|hide)\b/.test(said) && !out.cmds.some((c) => c.ops?.some((o) => o.op === 'unfx'))) {
        out.cmds = out.cmds.filter((c) => !c.ops?.some((o) => o.op === 'hide'));
        out.cmds.unshift({ label: `Remove ${FX[n.fx].label}`, ops: [{ op: 'unfx', name: n.fx }] });
      }
    }
    return { ...out, named: n.el };
  }

  // Spoken names: what an element is called, so the hover label and side panel can teach it
  const NOUN_OF_TAG = { NAV: 'navigation', HEADER: 'header', FOOTER: 'footer', MAIN: 'page', BODY: 'page', BUTTON: 'button', A: 'link', H1: 'main heading', H2: 'heading', H3: 'heading', H4: 'heading', H5: 'heading', H6: 'heading', P: 'paragraph', IMG: 'image', VIDEO: 'video', INPUT: 'input', TEXTAREA: 'text box', SELECT: 'dropdown', FORM: 'form', UL: 'list', OL: 'list', LI: 'list item', SECTION: 'section', ARTICLE: 'card', ASIDE: 'sidebar', TABLE: 'table', FIGURE: 'figure', BLOCKQUOTE: 'quote', LABEL: 'label' };
  const STOP = new Set(['the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'your', 'you', 'is', 'are', 'it', 'this', 'that', 'by', 'at', 'from', 'we', 'our', 'i', 'my']);
  const wordsOf = (s) => (s || '').toLowerCase().replace(/[^\p{L}\p{N}\s'&-]/gu, ' ').split(/\s+/).filter(Boolean);

  function kindOf(el) {
    if (el === document.body || el === root()) return 'page';
    if (el.getAttribute('role') === 'button' || (el.tagName === 'A' && /\b\w*(btn|button)\w*\b/i.test(el.className))) return 'button';
    if (el.tagName.toLowerCase() === 'svg') return 'icon';
    if (NOUN_OF_TAG[el.tagName]) return NOUN_OF_TAG[el.tagName];
    const kids = [...el.children].filter(isBoxy);
    const cs = getComputedStyle(el);
    if (kids.length >= 2 && /flex|grid/.test(cs.display) && kids.every((k) => k.tagName === kids[0].tagName)) return /grid/.test(cs.display) ? 'grid' : 'row';
    if (el.children.length && isBoxy(el)) return 'card';
    if (!el.children.length && el.textContent.trim()) return 'text';
    return 'box';
  }

  // { say: "start focus button", kind: "button", aliases: [...] }
  function nameOf(el) {
    if (!el) return { say: 'the page', kind: 'page', aliases: [] };
    const kind = kindOf(el);
    if (kind === 'page') return { say: 'page', kind, aliases: [] };
    const given = el.dataset.livelyName || el.getAttribute('aria-label') || (el.id && el.id.replace(/[-_]/g, ' '));
    if (given) return { say: given.toLowerCase(), kind, aliases: [] };
    const own = /^(button|link|heading|main heading|paragraph|text|list item|label)$/.test(kind);
    const source = el.tagName === 'IMG' ? el.alt : own ? el.textContent : (el.querySelector('h1, h2, h3, h4, h5, h6, strong, b, legend, label') || {}).textContent;
    const w = wordsOf(source).slice(0, 3);
    // Siblings of the same kind with no words of their own get numbers: "card 2"
    let n = '';
    if (!w.length && el.parentElement) {
      const same = [...el.parentElement.children].filter((c) => c.tagName === el.tagName);
      if (same.length > 1) n = ` ${same.indexOf(el) + 1}`;
    }
    const say = w.length ? `${w.join(' ')} ${kind}` : `${kind}${n}`;
    const nouns = kind === 'main heading' ? ['heading', 'title', 'headline'] : kind === 'heading' ? ['heading', 'title'] : [kind];
    const aliases = new Set();
    if (n) aliases.add(say);
    for (let i = w.length; i >= 1; i--) {
      const q = w.slice(0, i);
      if (i === 1 && (STOP.has(q[0]) || q[0].length < 4)) continue;
      for (const noun of nouns) aliases.add(`${q.join(' ')} ${noun}`);
    }
    return { say, kind, aliases: [...aliases] };
  }

  function labelOf(el) {
    if (!el) return '';
    if (el.dataset.livelyName) return el.dataset.livelyName;
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    const cls = [...el.classList].filter((c) => !c.startsWith('lv-'))[0];
    return el.tagName.toLowerCase() + (cls ? `.${cls}` : '');
  }

  // ---------------------------------------------------------------------------
  // The library: spoken phrases -> ops. Longest match wins where phrases overlap.
  // `cat` and `ex` feed the library browser; `ex` is a phrase you can say.

  const MILD = /\b(a (little )?bit|slightly|a little|a tad|little|bit|touch)\b/;
  const STRONG = /\b(much|a lot|way|really|very|super|lots|significantly|massively)\b/;
  const TEXT_WORDS = /\b(text|font|title|titles|heading|headings|headline|words|label|labels|copy)\b/;
  const COLOR_RE = Object.keys(COLORS).join('|');
  const SHADE_RE = Object.keys(SHADES).join('|');
  const HOVER_KINDS = 'lift|grow|scale up|zoom|glow|brighten|lighten|darken|tilt|underline';
  const HOVER_OF = { lift: 'lift', grow: 'grow', 'scale up': 'grow', zoom: 'grow', glow: 'glow', brighten: 'brighten', lighten: 'brighten', darken: 'darken', tilt: 'tilt', underline: 'underline' };

  function intensity(text, start, end) {
    const around = text.slice(Math.max(0, start - 22), end + 12);
    if (STRONG.test(around)) return 'strong';
    if (MILD.test(around)) return 'mild';
    return 'normal';
  }
  const grow = { mild: 1.08, normal: 1.18, strong: 1.4 };
  const preset = (name) => () => [{ op: 'preset', name }];
  const anim = (name) => (c) => [{ op: 'animate', name, stagger: c.stagger }];

  const LIBRARY = [
    // Size & spacing
    { cat: 'Size & spacing', label: 'Bigger', ex: 'make it a bit bigger', re: /\b(bigger|larger|grow|enlarge|increase(?: the)? size|scale(?: it)? up|big)\b/,
      ops: (c) => [{ op: 'scale', mode: c.textMode ? 'text' : 'all', factor: grow[c.level] }] },
    { cat: 'Size & spacing', label: 'Smaller', ex: 'make it a lot smaller', re: /\b(smaller|shrink|tinier|tiny|scale(?: it)? down|reduce(?: the)? size|small)\b/,
      ops: (c) => [{ op: 'scale', mode: c.textMode ? 'text' : 'all', factor: 1 / grow[c.level] }] },
    { cat: 'Size & spacing', label: 'More space', ex: 'give it more breathing room', re: /\b(more (?:space|spacing|padding|room|breathing room|gap)|spread (?:it |things |them )?out|roomier|airier|less cramped|loosen(?: it)? up)\b/,
      ops: (c) => [{ op: 'scale', mode: 'spacing', factor: grow[c.level] + 0.1 }] },
    { cat: 'Size & spacing', label: 'Tighter', ex: 'make it more compact', re: /\b(less (?:space|spacing|padding|room|gap)|tighter|tighten(?: it)?(?: up)?|more compact|compact|denser|condense)\b/,
      ops: (c) => [{ op: 'scale', mode: 'spacing', factor: 1 / (grow[c.level] + 0.1) }] },
    { cat: 'Size & spacing', label: 'Wider', ex: 'make it wider', re: /\b(wider|widen)\b/, ops: () => [{ op: 'scale', mode: 'width', factor: 1.15 }] },
    { cat: 'Size & spacing', label: 'Narrower', ex: 'make it narrower', re: /\b(narrower|skinnier)\b/, ops: () => [{ op: 'scale', mode: 'width', factor: 0.87 }] },
    { cat: 'Size & spacing', label: 'Taller', ex: 'make it taller', re: /\b(taller|more height)\b/, ops: () => [{ op: 'scale', mode: 'height', factor: 1.25 }] },
    { cat: 'Size & spacing', label: 'Shorter', ex: 'make it shorter', re: /\b(shorter|less tall|less height)\b/, ops: () => [{ op: 'scale', mode: 'height', factor: 0.8 }] },
    { cat: 'Size & spacing', label: 'Full width', ex: 'make it full width', re: /\bfull[- ]width\b/, ops: () => [{ op: 'style', props: [{ prop: 'max-width', value: 'none' }, { prop: 'width', value: '100%' }] }] },
    { cat: 'Size & spacing', label: 'Full height', ex: 'make it full screen height', re: /\b(full[- ]height|full[- ]screen(?: height)?)\b/, ops: preset('full-height') },

    // Surface styles
    { cat: 'Surface styles', label: 'Liquid glass', ex: 'add liquid glass', re: /\b(liquid glass|glass(?:y|morphism|morphic)?|frosted(?: glass)?|translucent)\b/, ops: preset('glass') },
    { cat: 'Surface styles', label: 'Neumorphism', ex: 'make it neumorphic', re: /\b(n(?:eu|eo)[- ]?morph(?:ism|ic)?|soft ui|embossed)\b/, ops: preset('neumorphic') },
    { cat: 'Surface styles', label: 'Pressed in', ex: 'make it look pressed in', re: /\b(pressed(?: in)?|pushed in|debossed|sunken|inset)\b/, ops: preset('pressed') },
    { cat: 'Surface styles', label: 'Claymorphism', ex: 'make it claymorphic', re: /\b(clay(?:morphism|morphic|ey|y)?|puffy|squishy)\b/, ops: preset('clay') },
    { cat: 'Surface styles', label: 'Neo-brutalism', ex: 'make it brutalist', re: /\b((?:neo[- ]?)?brutal(?:ism|ist)?)\b/, ops: preset('brutal') },
    { cat: 'Surface styles', label: 'Material', ex: 'make it material design', re: /\bmaterial(?: design| style)?\b/, ops: preset('material') },
    { cat: 'Surface styles', label: 'Minimal', ex: 'make it more minimal', re: /\b(minimal(?:ist|ism)?|clean(?:er)?|simpl(?:e|er|ify))\b/, ops: preset('minimal') },
    { cat: 'Surface styles', label: 'Skeuomorphic', ex: 'make it skeuomorphic', re: /\b(skeuomorph(?:ic|ism)?|realistic|tactile)\b/, ops: preset('skeuo') },
    { cat: 'Surface styles', label: 'Neon', ex: 'make it neon pink', re: new RegExp(`\\bneon(?:[- ](${COLOR_RE}))?\\b`), ops: (c) => [{ op: 'preset', name: 'neon', value: c.m[1] || null }] },
    { cat: 'Surface styles', label: 'Gradient', ex: 'add a gradient', re: /\b(add (?:a )?gradient|gradient(?: background)?)\b/, ops: preset('gradient') },
    { cat: 'Surface styles', label: 'Animated gradient', ex: 'add an animated gradient', re: /\b((?:animated|moving|shifting|shimmering|aurora) gradient|aurora)\b/, ops: preset('animated-gradient') },
    { cat: 'Surface styles', label: 'Dark', ex: 'make it dark mode', re: /\b(dark(?:er)?(?: mode| theme)?|black)\b/, ops: preset('dark') },
    { cat: 'Surface styles', label: 'Light', ex: 'make it light mode', re: /\b(light(?:er)?(?: mode| theme)?|white)\b/, ops: preset('light') },
    { cat: 'Surface styles', label: 'High contrast', ex: 'make it high contrast', re: /\b(high[- ]contrast|more readable|accessible contrast)\b/, ops: preset('high-contrast') },
    { cat: 'Surface styles', label: 'Primary', ex: 'make it a primary button', re: /\b(primary(?: button)?|call to action|cta)\b/, ops: preset('primary') },
    { cat: 'Surface styles', label: 'Secondary', ex: 'make it a secondary button', re: /\bsecondary(?: button)?\b/, ops: preset('secondary') },
    { cat: 'Surface styles', label: 'Ghost', ex: 'make it a ghost button', re: /\b(ghost(?: button)?|outline button|transparent button)\b/, ops: preset('ghost') },

    // Shadow & depth
    { cat: 'Shadow & depth', label: 'Elevated', ex: 'add a drop shadow', re: /\b(more shadow|bigger shadow|deeper shadow|elevat(?:e|ed|ion)|lift(?: it)?(?: up)?|drop shadow|add (?:a )?shadow|more depth)\b/, ops: preset('elevated') },
    { cat: 'Shadow & depth', label: 'Subtle shadow', ex: 'give it a subtle shadow', re: /\b(less shadow|subtle shadow|softer shadow|light shadow|small shadow)\b/, ops: preset('subtle') },
    { cat: 'Shadow & depth', label: 'Flat', ex: 'make it flat', re: /\b(no shadows?|remove (?:the )?shadows?|flat(?:ter)?)\b/, ops: preset('flat') },
    { cat: 'Shadow & depth', label: 'Inner shadow', ex: 'add an inner shadow', re: /\b(inner shadow|inset shadow)\b/, ops: preset('inner-shadow') },
    { cat: 'Shadow & depth', label: 'Hard shadow', ex: 'give it a hard shadow', re: /\b(hard shadow|solid shadow|offset shadow|retro shadow)\b/, ops: preset('hard-shadow') },
    { cat: 'Shadow & depth', label: 'Glow', ex: 'add a glow', re: /\b(add (?:a )?glow|glow)\b/, ops: preset('glow') },
    { cat: 'Shadow & depth', label: 'Make it pop', ex: 'make it pop', re: /\b(make (?:it|this|them) pop|stand out|more eye[- ]catching)\b/, ops: preset('pop') },

    // Shape & border
    { cat: 'Shape & border', label: 'Rounder', ex: 'round the corners more', re: /\b(round(?:er|ed)?(?: corners)?|more rounded|softer corners|curv(?:y|ier))\b/, ops: preset('rounder') },
    { cat: 'Shape & border', label: 'Sharper', ex: 'give it square corners', re: /\b(sharp(?:er)?(?: corners)?|square(?:r|d)?(?: corners| off)?|less round(?:ed)?|no (?:rounded )?corners)\b/, ops: preset('sharper') },
    { cat: 'Shape & border', label: 'Pill', ex: 'make it pill shaped', re: /\bpill(?:[- ]shaped)?\b/, ops: preset('pill') },
    { cat: 'Shape & border', label: 'Circle', ex: 'make it a circle', re: /\b(circle|circular)\b/, ops: preset('circle') },
    { cat: 'Shape & border', label: 'Tilt', ex: 'tilt it slightly', re: /\b(tilt(?:ed)?|rotate(?:d)? slightly|angle(?:d)? it|crooked)\b/, ops: preset('tilt') },
    { cat: 'Shape & border', label: 'Straighten', ex: 'straighten it', re: /\b(straighten(?: it)?|no tilt|level it)\b/, ops: preset('straight') },
    { cat: 'Shape & border', label: 'Outline', ex: 'add a border', re: /\b(add (?:a )?border|outlined?|bordered|with (?:a )?border)\b/, ops: preset('outline') },
    { cat: 'Shape & border', label: 'Thick border', ex: 'give it a thick border', re: /\b(thick(?:er)? border|bold border|heavy border)\b/, ops: preset('thick-border') },
    { cat: 'Shape & border', label: 'Dashed', ex: 'make the border dashed', re: /\bdashed(?: border)?\b/, ops: preset('dashed') },
    { cat: 'Shape & border', label: 'Dotted', ex: 'make the border dotted', re: /\bdotted(?: border)?\b/, ops: preset('dotted') },
    { cat: 'Shape & border', label: 'No border', ex: 'remove the border', re: /\b(no borders?|remove (?:the )?borders?|borderless)\b/, ops: preset('noborder') },

    // Colour
    { cat: 'Colour', label: 'Colour', ex: 'make it light blue', re: new RegExp(`\\b(?:(${SHADE_RE}) )?(${COLOR_RE})(?:[- ](text|border|outline|glow|shadow|gradient|background|bg))?\\b`),
      ops: (c) => {
        const part = { outline: 'border', bg: 'background', glow: 'shadow' }[c.m[3]] || c.m[3] || (c.textMode ? 'text' : 'auto');
        return [{ op: 'color', value: c.m[2], shade: c.m[1] || null, part }];
      } },
    { cat: 'Colour', label: 'Vibrant', ex: 'make it more vibrant', re: /\b(vibrant|more colou?rful|saturated|punchy|vivid)\b/, ops: preset('vibrant') },
    { cat: 'Colour', label: 'Muted', ex: 'tone it down', re: /\b(muted|desaturated?|subdued|calmer|tone(?: it)? down|toned down)\b/, ops: preset('muted') },
    { cat: 'Colour', label: 'Grayscale', ex: 'make it black and white', re: /\b(gr[ae]yscale|black and white|monochrome)\b/, ops: preset('grayscale') },
    { cat: 'Colour', label: 'Brighter', ex: 'make it brighter', re: /\b(brighter|brighten(?: it)?(?: up)?)\b/, ops: preset('brighter') },
    { cat: 'Colour', label: 'Dimmer', ex: 'dim it', re: /\b(dimmer|dim(?: it)?)\b/, ops: preset('dimmer') },
    { cat: 'Colour', label: 'More contrast', ex: 'add more contrast', re: /\b(more contrast|contrastier)\b/, ops: preset('contrast') },

    // Typography
    { cat: 'Typography', label: 'Bold', ex: 'make the text bold', re: /\b(bold(?:er)?|heavier|thicker (?:text|font))\b/, ops: preset('bold') },
    { cat: 'Typography', label: 'Regular weight', ex: 'make it less bold', re: /\b(less bold|lighter (?:weight|font)|regular weight|not bold|unbold)\b/, ops: preset('regular') },
    { cat: 'Typography', label: 'Italic', ex: 'make it italic', re: /\b(italic(?:s|ize)?|slanted)\b/, ops: preset('italic') },
    { cat: 'Typography', label: 'No italic', ex: 'no italics', re: /\b(no italics?|not italic|upright)\b/, ops: preset('upright') },
    { cat: 'Typography', label: 'Uppercase', ex: 'make it all caps', re: /\b(upper ?case|all caps|capitals|caps)\b/, ops: preset('uppercase') },
    { cat: 'Typography', label: 'Lowercase', ex: 'make it lowercase', re: /\blower ?case\b/, ops: preset('lowercase') },
    { cat: 'Typography', label: 'Title case', ex: 'make it title case', re: /\b(title case|capitali[sz]e(?:d)?)\b/, ops: preset('capitalize') },
    { cat: 'Typography', label: 'Normal case', ex: 'no caps', re: /\b(normal case|no caps|sentence case)\b/, ops: preset('normal-case') },
    { cat: 'Typography', label: 'Underline', ex: 'underline it', re: /\bunderline(?:d)?\b/, ops: preset('underline') },
    { cat: 'Typography', label: 'No underline', ex: 'remove the underline', re: /\b(no underline|remove (?:the )?underline|not underlined)\b/, ops: preset('no-underline') },
    { cat: 'Typography', label: 'Wider letters', ex: 'add more letter spacing', re: /\b((?:wider|more|bigger|increase(?:d)?) (?:letter[- ]spacing|tracking)|spaced[- ]out letters|tracking (?:wider|out))\b/, ops: preset('tracking-wide') },
    { cat: 'Typography', label: 'Tighter letters', ex: 'tighter letter spacing', re: /\b((?:tighter|less|smaller|reduce(?:d)?) (?:letter[- ]spacing|tracking)|tracking (?:tighter|in))\b/, ops: preset('tracking-tight') },
    { cat: 'Typography', label: 'Taller lines', ex: 'more line height', re: /\b((?:more|taller|bigger|increase(?:d)?) line[- ]height|more leading|airier lines)\b/, ops: preset('leading-loose') },
    { cat: 'Typography', label: 'Tighter lines', ex: 'tighter line height', re: /\b((?:less|smaller|tighter|reduce(?:d)?) line[- ]height|less leading)\b/, ops: preset('leading-tight') },
    { cat: 'Typography', label: 'Serif', ex: 'use a serif font', re: /\b(serif(?: font)?|editorial font|classic font)\b/, ops: preset('serif') },
    { cat: 'Typography', label: 'Sans', ex: 'use a sans serif font', re: /\b(sans(?:[- ]serif)?(?: font)?|modern font)\b/, ops: preset('sans') },
    { cat: 'Typography', label: 'Mono', ex: 'use a monospace font', re: /\b(mono(?:space|spaced)?(?: font)?|code font|terminal font)\b/, ops: preset('mono') },
    { cat: 'Typography', label: 'Rounded font', ex: 'use a rounded font', re: /\b(rounded font|round font|friendly font)\b/, ops: preset('rounded-font') },
    { cat: 'Typography', label: 'Gradient text', ex: 'make the title gradient text', re: /\b(gradient (?:text|title|heading)s?|(?:text|title|heading) gradient)\b/, ops: preset('gradient-text') },
    { cat: 'Typography', label: 'Text shadow', ex: 'add a text shadow', re: /\btext shadow\b/, ops: preset('text-shadow') },
    { cat: 'Typography', label: 'No text shadow', ex: 'remove the text shadow', re: /\b(no text shadow|remove (?:the )?text shadow)\b/, ops: preset('no-text-shadow') },

    // Layout
    { cat: 'Layout', label: 'Centered on screen', ex: 'center it on the screen', re: /\b(cent(?:er|re)(?:ed)?(?: (?:it|this|that|everything|them|the content))? (?:on|in|to|within|across)(?: the)? (?:middle of the )?(?:screen|page|viewport|window)|(?:in|to|at) the (?:very )?(?:middle|center|centre) of the (?:screen|page|viewport|window)|cent(?:er|re)(?:ed)? (?:vertically|both ways|horizontally and vertically)|dead cent(?:er|re)|middle of the screen)\b/, ops: preset('center-screen') },
    { cat: 'Layout', label: 'Centered', ex: 'center it', re: /\b(cent(?:er|re)(?:ed)?(?: (?:everything|the content|it))?|align(?:ed)? (?:to the )?(?:center|centre|middle))\b/, ops: preset('center') },
    { cat: 'Layout', label: 'Left aligned', ex: 'align it left', re: /\b(left[- ]align(?:ed)?|align(?:ed)? (?:to the )?left)\b/, ops: preset('left') },
    { cat: 'Layout', label: 'Right aligned', ex: 'align it right', re: /\b(right[- ]align(?:ed)?|align(?:ed)? (?:to the )?right)\b/, ops: preset('right') },
    { cat: 'Layout', label: 'Space between', ex: 'space them apart', re: /\b(space(?:d)? (?:between|them apart|apart)|spread (?:them|it) apart|push(?: them)? apart)\b/, ops: preset('space-between') },
    { cat: 'Layout', label: 'Columns', ex: 'two columns', re: /\b(one|single|two|three|four|1|2|3|4) columns?\b/,
      ops: (c) => [{ op: 'layout', columns: { one: 1, single: 1, two: 2, three: 3, four: 4 }[c.m[1]] || Number(c.m[1]) }] },
    { cat: 'Layout', label: 'Stacked', ex: 'stack them', re: /\b(stack(?:ed)?(?: them| it)?(?: vertically)?|vertical(?:ly)?)\b/, ops: () => [{ op: 'layout', direction: 'column' }] },
    { cat: 'Layout', label: 'In a row', ex: 'put them side by side', re: /\b(side by side|in a row|horizontal(?:ly)?)\b/, ops: () => [{ op: 'layout', direction: 'row' }] },
    { cat: 'Layout', label: 'Reverse order', ex: 'reverse the order', re: /\b(reverse(?: the)?(?: order)?|flip the order|swap (?:the )?order)\b/, ops: () => [{ op: 'layout', direction: 'reverse' }] },
    { cat: 'Layout', label: 'Wrap', ex: 'let them wrap', re: /\b(wrap(?:ping)?|let (?:them|it) wrap)\b/, ops: preset('wrap') },
    { cat: 'Layout', label: 'Move', ex: 'move it to the top', re: /\b(?:move|put|send|bring)(?: (?:it|this|that|the [a-z ]+?))?(?: to)?(?: the)? (top|bottom|up|down|first|last|start|end)\b/,
      ops: (c) => [{ op: 'move', to: c.m[1] }] },
    { cat: 'Layout', label: 'Sticky', ex: 'make it sticky', re: /\b(sticky|stick to the top|pin(?:ned)?(?: it)? to the top)\b/, ops: preset('sticky') },
    { cat: 'Layout', label: 'Hide', ex: 'hide it', re: /\b(hide|remove|delete|get rid of|take (?:it |this |that )?(?:out|away))\b/, ops: () => [{ op: 'hide' }] },
    { cat: 'Layout', label: 'Show', ex: 'bring it back', re: /\b(show|bring (?:it |this |that )?back|unhide|restore)\b/, ops: () => [{ op: 'show' }] },

    // Motion
    { cat: 'Motion', label: 'Fade in', ex: 'fade it in', re: /\b(fade(?:s|d)? (?:it |them )?in|fade[- ]in|fade)\b/, ops: anim('fade-in') },
    { cat: 'Motion', label: 'Slide in', ex: 'slide it in from the left', re: /\bslide(?:s)?(?:[a-z ]{0,30}? from(?: the)? (left|right|top|bottom|below|above)| (up|down|left|right)|(?: (?:it|them))?(?:[- ]?in)?)\b/,
      ops: (c) => {
        const from = c.m[1];
        const dir = c.m[2];
        const name = from ? { left: 'slide-right', right: 'slide-left', top: 'slide-down', above: 'slide-down', bottom: 'slide-up', below: 'slide-up' }[from]
          : dir ? { up: 'slide-up', down: 'slide-down', left: 'slide-left', right: 'slide-right' }[dir] : 'slide-up';
        return [{ op: 'animate', name, stagger: c.stagger }];
      } },
    { cat: 'Motion', label: 'Pop in', ex: 'make it pop in', re: /\b(pop(?:s|ping)?[- ]?(?:in|up)|zoom(?:s)?[- ]?in|scale[- ]in)\b/, ops: anim('pop-in') },
    { cat: 'Motion', label: 'Blur in', ex: 'blur it in', re: /\bblur(?:s)?[- ]?(?:it )?in\b/, ops: anim('blur-in') },
    { cat: 'Motion', label: 'Flip in', ex: 'flip it in', re: /\bflip(?:s)?[- ]?(?:it )?in\b/, ops: anim('flip-in') },
    { cat: 'Motion', label: 'One by one', ex: 'animate the cards in one by one', re: /\b(one (?:by|after) (?:one|another)|stagger(?:ed)?|cascade|cascading)\b/, ops: () => [{ op: 'animate', name: 'slide-up', stagger: true }] },
    { cat: 'Motion', label: 'Animate', ex: 'add an entrance animation', re: /\b(animate (?:it|this|them) in|add (?:an |some )?(?:entrance )?animation|make (?:it|this|them) animated|add (?:some )?motion|entrance animation)\b/, ops: anim('slide-up') },
    { cat: 'Motion', label: 'Bounce', ex: 'make it bounce', re: /\b(bounc(?:e|y|ing))\b/, ops: anim('bounce') },
    { cat: 'Motion', label: 'Pulse', ex: 'make it pulse', re: /\b(puls(?:e|ing|ate)|heartbeat|throb(?:bing)?)\b/, ops: anim('pulse') },
    { cat: 'Motion', label: 'Float', ex: 'make it float', re: /\b(float(?:ing|y)?|levitat(?:e|ing)|hover in place)\b/, ops: anim('float') },
    { cat: 'Motion', label: 'Spin', ex: 'make it spin', re: /\b(spin(?:ning)?|rotat(?:e|ing) continuously|keep rotating)\b/, ops: anim('spin') },
    { cat: 'Motion', label: 'Shake', ex: 'make it shake', re: /\b(shak(?:e|ing|y))\b/, ops: anim('shake') },
    { cat: 'Motion', label: 'Wiggle', ex: 'make it wiggle', re: /\b(wiggl(?:e|ing|y)|jiggl(?:e|ing|y))\b/, ops: anim('wiggle') },
    { cat: 'Motion', label: 'Glowing', ex: 'make it glow and pulse', re: /\b(glowing|pulsing glow|glow(?:s)? and pulse|glow pulse|breathing glow)\b/, ops: anim('glow') },
    { cat: 'Motion', label: 'Breathe', ex: 'make it breathe', re: /\b(breath(?:e|ing))\b/, ops: anim('breathe') },
    { cat: 'Motion', label: 'Drop in', ex: 'drop it in from above', re: /\bdrop(?:s|ping)?[- ](?:it |them )?(?:in|down)\b/, ops: anim('drop-in') },
    { cat: 'Motion', label: 'Roll in', ex: 'roll it in', re: /\broll(?:s)?[- ](?:it |them )?in\b/, ops: anim('roll-in') },
    { cat: 'Motion', label: 'Swing', ex: 'make it swing', re: /\b(swing(?:s|ing|y)?)\b/, ops: anim('swing') },
    { cat: 'Motion', label: 'Jelly', ex: 'make it jelly', re: /\b(jell(?:o|y)|rubber ?band|squish(?:y)?|wobbl(?:e|y))\b/, ops: anim('jelly') },
    // Content phrases are matched in parse() on the original wording (to keep its casing); these entries only list them
    { cat: 'Content', label: 'Change text', ex: 'change the text to Get started', re: /(?!)/ },
    { cat: 'Content', label: 'Make it say', ex: 'make the button say Sign up', re: /(?!)/ },
    { cat: 'Content', label: 'Replace words', ex: 'replace free with pro', re: /(?!)/ },
    { cat: 'Content', label: 'Add a box', ex: 'add a box below this', re: /(?!)/ },
    { cat: 'Content', label: 'Add a heading', ex: 'add a heading that says Our work', re: /(?!)/ },
    { cat: 'Content', label: 'Add a button', ex: 'add a button that says Get started', re: /(?!)/ },
    { cat: 'Content', label: 'Add text', ex: 'add a paragraph saying Built for teams', re: /(?!)/ },
    { cat: 'Content', label: 'Add a divider', ex: 'add a divider above this', re: /(?!)/ },
    { cat: 'Content', label: 'Add an image', ex: 'add an image placeholder', re: /(?!)/ },
    { cat: 'Effects', label: 'Stronger', ex: 'make the effect stronger', re: /\b((?:strength|intensity)(?: of (?:the |that |this )?(?:effect|it))? (?:bigger|higher|stronger|more|up)|(?:increase|raise|turn up|boost) the (?:strength|intensity)|stronger|more intense|intensify|punchier)\b/, ops: () => [{ op: 'strength', factor: 1.4 }] },
    { cat: 'Effects', label: 'Subtler', ex: 'make it more subtle', re: /\b((?:strength|intensity)(?: of (?:the |that |this )?(?:effect|it))? (?:smaller|lower|weaker|less|down)|(?:decrease|lower|reduce|turn down) the (?:strength|intensity)|subtler|more subtle|less intense|tone (?:it )?down)\b/, ops: () => [{ op: 'strength', factor: 0.7 }] },
    { cat: 'Effects', label: 'Remove effect', ex: 'remove the effect', re: /\b(remove|stop|turn off|get rid of) (?:the |that |this )?effects?\b/, ops: () => [{ op: 'fx', name: 'none' }] },
    { cat: 'Motion', label: 'Faster',ex: 'make the animation faster', re: /\b(faster|quicker|speed (?:it )?up)\b/, ops: () => [{ op: 'speed', factor: 0.6 }] },
    { cat: 'Motion', label: 'Slower', ex: 'make the animation slower', re: /\b(slower|slow (?:it )?down)\b/, ops: () => [{ op: 'speed', factor: 1.6 }] },
    { cat: 'Motion', label: 'Stop animating', ex: 'stop the animation', re: /\b(stop (?:the )?anim\w*|no animations?|remove (?:the )?animations?|stop (?:moving|spinning|bouncing|pulsing|floating|wiggling|shaking))\b/, ops: anim('none') },
    { cat: 'Motion', label: 'Smooth transitions', ex: 'add smooth transitions', re: /\b(smooth(?:er)? transitions?|add transitions?|smooth it out)\b/, ops: preset('transition') },

    // Hover & press
    { cat: 'Hover & press', label: 'Hover effect', ex: 'lift on hover', re: new RegExp(`\\b(?:(${HOVER_KINDS})s? )?(?:on |when (?:i |you |it(?:'s| is) )?|while )?hover(?:ed|ing|s)?(?: (?:effect|state))?(?:(?: that| to| and| it)?(?: should)? (${HOVER_KINDS})s?)?\\b`),
      ops: (c) => [{ op: 'hover', name: HOVER_OF[c.m[1] || c.m[2]] || (/glow/.test(c.t) ? 'glow' : 'lift') }] },
    { cat: 'Hover & press', label: 'Press effect', ex: 'add a press effect', re: /\b(press(?:able)? effect|click effect|press state|squish when (?:clicked|pressed)|pressable)\b/, ops: () => [{ op: 'hover', name: 'press' }] },
    { cat: 'Hover & press', label: 'No hover', ex: 'remove the hover effect', re: /\b(no hover(?: effects?)?|remove (?:the )?hover(?: effects?)?)\b/, ops: () => [{ op: 'hover', name: 'none' }] },

    // Effects
    { cat: 'Effects', label: 'Blur', ex: 'blur it', re: /\b(blurr(?:y|ed)|blur it|add (?:a )?blur)\b/, ops: preset('blur') },
    { cat: 'Effects', label: 'Remove filters', ex: 'remove the blur', re: /\b(no (?:blur|filters?)|remove (?:the )?(?:blur|filters?)|unblur)\b/, ops: preset('no-filter') },
    { cat: 'Effects', label: 'Faded', ex: 'make it semi transparent', re: /\b(faded|washed out|semi[- ]?transparent|see[- ]through|transparent|ghosted)\b/, ops: preset('faded') },
    { cat: 'Effects', label: 'Opaque', ex: 'make it fully opaque', re: /\b(opaque|fully visible|solid)\b/, ops: preset('opaque') },

    // Editing — meta words that steer the dial
    { cat: 'Editing', label: 'Clear', ex: 'reset this', op: true, re: /\b(reset (?:this|it|that)|back to (?:normal|original)|original (?:style|look)|remove (?:all )?(?:the )?styles?|plain|clear (?:this|it|styles?))\b/, ops: () => [{ op: 'clear' }] },
    { cat: 'Editing', meta: 'replay', label: 'Replay', ex: 'play it again', re: /\b(replay|play (?:it |that |the animation )?again|run (?:it|that) again|show (?:me )?(?:the )?animation)\b/ },
    { cat: 'Editing', meta: 'undo', label: 'Undo', ex: 'undo', re: /\b(undo(?: that)?|go back|revert)\b/ },
    { cat: 'Editing', meta: 'reset', label: 'Reset all', ex: 'start over', re: /\b(reset(?: everything)?|start over)\b/ },
    { cat: 'Editing', meta: 'more', label: 'More', ex: 'bigger… more… more', re: /\b(even more|more|again|keep going)\b/ },
    { cat: 'Editing', meta: 'less', label: 'Less', ex: 'bigger… too much', re: /\b(less|too much|back off|not that much)\b/ },
    { cat: 'Editing', meta: 'no', label: 'Correction', ex: 'bigger, no, smaller', re: /\b(no|nope|actually|wait|not that|scratch that|instead)\b/ },
  ];
  const MODIFIER_CATS = new Set(['Surface styles', 'Colour', 'Effects', 'Shadow & depth', 'Shape & border', 'Typography']);
  const DET_MOD = /\b(?:the|this|that|these|those|my|our|its)\s+(?:[a-z]+\s+)?$/;
  const UI_NOUN = /^\s*(?:[a-z]+\s+)?(?:buttons?|cards?|sections?|text|headings?|titles?|links?|images?|box(?:es)?|panels?|nav|navbar|menus?|header|footer|cursor|background|border|icons?|logos?|badges?|pills?|tags?|banners?|rows?|grid|list|items?|form|inputs?|fields?|ones?|things?|parts?|effect|area|block|bar)\b/;
  const STAGGER = /\b(one (?:by|after) (?:one|another)|stagger(?:ed)?|cascad(?:e|ing)|in sequence)\b/;

  function parse(text) {
    // Text and new elements first, on the original wording; the rest still goes through the library
    const content = contentCmd(text);
    if (content) {
      const { cmds, textMode } = content.rest.trim() ? parse(content.rest) : { cmds: [], textMode: false };
      return { cmds: [content.cmd, ...cmds], textMode };
    }
    const t = ` ${text.toLowerCase().replace(/[^\w\s'-]/g, ' ')} `;
    const textMode = TEXT_WORDS.test(t);
    const stagger = STAGGER.test(t);
    const hits = [];
    for (const rule of LIBRARY) {
      const re = new RegExp(rule.re.source, 'g');
      let m;
      while ((m = re.exec(t))) {
        if (!m[0]) { re.lastIndex++; continue; }
        hits.push({ rule, m, start: m.index, end: m.index + m[0].length });
      }
    }
    hits.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));
    const picked = [];
    let edge = -1;
    for (const h of hits) if (h.start >= edge) { picked.push(h); edge = h.end; }

    const cmds = [];
    let lastWasNo = false;
    for (const h of picked) {
      const { rule } = h;
      if (rule.meta === 'no') {
        if (!lastWasNo) cmds.pop();
        lastWasNo = true;
        continue;
      }
      lastWasNo = false;
      if (rule.meta === 'more' || rule.meta === 'less') {
        const prev = [...cmds].reverse().find((c) => c.ops);
        if (!prev) continue;
        const ops = rule.meta === 'more' ? prev.ops : invert(prev.ops);
        if (ops) cmds.push({ label: `${prev.label} ${rule.meta === 'more' ? '+' : '−'}`, ops });
        continue;
      }
      if (rule.meta) {
        cmds.push({ label: rule.label, meta: rule.meta });
        continue;
      }
      // "One by one" on its own animates; next to another animation it only staggers it
      if (rule.label === 'One by one' && picked.some((p) => p !== h && p.rule.cat === 'Motion' && !p.rule.meta)) continue;
      // A look word inside a noun phrase names the target ("the dark section", "the glass card"), it isn't a request
      if (MODIFIER_CATS.has(rule.cat) && DET_MOD.test(t.slice(0, h.start)) && UI_NOUN.test(t.slice(h.end))) continue;
      // A bare "on hover" next to an effect ("fill the button on hover") describes the effect, not a separate lift
      if (rule.label === 'Hover effect' && !h.m[1] && !h.m[2] && picked.some((p) => p.rule.cat === 'Effects')) continue;
      cmds.push({ label: rule.label, ops: rule.ops({ m: h.m, t, textMode, stagger, level: intensity(t, h.start, h.end) }) });
    }
    return { cmds, textMode };
  }

  function invert(ops) {
    if (!ops.every((o) => o.op === 'scale')) return null;
    return ops.map((o) => ({ ...o, factor: 1 / Math.sqrt(o.factor) }));
  }

  // ---------------------------------------------------------------------------
  // History

  let history = [{}];
  let histIdx = 0;
  let lastTarget = null;
  const log = [];

  function build(base, cmds, target, regionList) {
    let st = clone(base);
    let undos = 0;
    spawnSeq = {};
    lastSpawned = null;
    for (const c of cmds) {
      if (c.meta === 'undo') { st = clone(history[Math.max(0, histIdx - ++undos)]); continue; }
      if (c.meta === 'reset') { st = {}; continue; }
      for (const op of c.ops || []) {
        const el = op.target ? findNamed(op.target.toLowerCase(), regionList) || target : target;
        const made = execOp(st, op, el);
        // "add a box and make it blue": what follows an insert applies to the new element
        if (op.op === 'insert' && made) target = made;
      }
    }
    return st;
  }

  // What undo steps back through: style commits, and components that were built
  const actions = [];

  function commit(st, label) {
    history = history.slice(0, histIdx + 1);
    history.push(st);
    histIdx++;
    version++;
    actions.push('style');
    log.push({ at: new Date().toISOString(), said: label });
    if (lastSpawned && st[idOf(lastSpawned)]?.['~exists']) lastTarget = lastSpawned;
    render(st);
    persist();
  }

  function undo() {
    const last = actions.pop();
    if (last && last.built) {
      removeBuilt(last.built);
      version++;
      say('lv', 'Undid that build.');
      return;
    }
    if (last && last.rewrite) {
      if (last.rewrite.el.isConnected) swapContent(last.rewrite.el, last.rewrite.html);
      version++;
      say('lv', 'Undid that change.');
      return;
    }
    if (histIdx === 0) return toast('Nothing to undo');
    histIdx--;
    version++;
    render(history[histIdx]);
    persist();
  }

  // Run a phrase straight away on a target (library browser, API)
  function apply(text, target) {
    const regionList = regions();
    const parsed = parseFor(text, regionList);
    const { named } = parsed;
    const { rest: cmds, any: libs } = takeLibs(parsed.cmds);
    if (libs && !cmds.length) return true;
    const t = named || target || lastTarget || root();
    if (cmds.some((c) => c.meta === 'replay')) replay();
    if (!cmds.some((c) => c.ops || c.meta === 'undo' || c.meta === 'reset')) return false;
    lastTarget = t;
    commit(build(history[histIdx], cmds, t, regionList), text);
    return true;
  }

  // ---------------------------------------------------------------------------
  // Change record for "flash it out": what Claude needs to write the change into source.

  function selectorOf(el) {
    if (el.id) return `#${CSS.escape(el.id)}`;
    if (el.dataset.livelyName) return `[data-lively-name="${el.dataset.livelyName}"]`;
    const parts = [];
    let n = el;
    while (n && n !== document.body && !n.id && !(n !== el && n.dataset.livelyName)) {
      const sameTag = n.parentElement ? [...n.parentElement.children].filter((c) => c.tagName === n.tagName) : [];
      const cls = [...n.classList].filter((c) => !c.startsWith('lv-'))[0];
      let part = n.tagName.toLowerCase() + (cls ? `.${cls}` : '');
      if (sameTag.length > 1) part += `:nth-of-type(${sameTag.indexOf(n) + 1})`;
      parts.unshift(part);
      n = n.parentElement;
    }
    if (n && n !== el && n !== document.body) parts.unshift(n.id ? `#${CSS.escape(n.id)}` : `[data-lively-name="${n.dataset.livelyName}"]`);
    return parts.join(' > ');
  }

  function changes() {
    const st = history[histIdx];
    return Object.entries(st).map(([id, props]) => {
      const el = els.get(id);
      // Added elements are reported as markup (with their final inline styles), not as style changes
      if (el._lvSpawn) return props['~exists'] && el.isConnected ? { added: el.dataset.lvNew, placement: placementOf(el), html: el.outerHTML.replace(/\sdata-(?:lively-id|lv-new)="[^"]*"/g, '') } : null;
      const styles = {};
      for (const [p, v] of Object.entries(props)) {
        if (p === '@hover') styles['hover effect'] = { from: orig.get(id).computed[p] || 'none', to: v || 'none' };
        else if (p === '~text') { if (v !== orig.get(id).computed[p]) styles.text = { from: orig.get(id).computed[p].trim(), to: v.trim() }; }
        else styles[p] = { from: orig.get(id).computed[p], to: v };
      }
      return { selector: selectorOf(el), name: labelOf(el), text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60), styles };
    }).filter(Boolean);
  }

  function placementOf(el) {
    const prev = el.previousElementSibling;
    const next = el.nextElementSibling;
    const real = (n) => n && !n._lvSpawn && !n.closest('[data-lively-ui]');
    return real(prev) ? `after \`${selectorOf(prev)}\`` : real(next) ? `before \`${selectorOf(next)}\`` : `inside \`${selectorOf(el.parentElement)}\``;
  }

  // CSS the changes depend on: keyframes used, and hover rules written against real selectors
  function supportCss() {
    const st = history[histIdx];
    const kf = new Set();
    const rules = [];
    for (const [id, props] of Object.entries(st)) {
      if (props['animation-name']?.startsWith('lv-')) kf.add(props['animation-name']);
      for (const name of (props['@hover'] || '').split(' ').filter(Boolean)) {
        const h = HOVERS[name];
        if (h) rules.push(`${selectorOf(els.get(id))}:${h.state || 'hover'} { ${h.css.replace(/ !important/g, '')}; transition: translate .25s, scale .25s, rotate .25s, box-shadow .25s, filter .25s; }`);
      }
    }
    return [...[...kf].map((n) => `@keyframes ${n} { ${ANIMS[n.slice(3)]?.kf || CUSTOM[n] || ''} }`), ...rules].join('\n');
  }

  // Components built from the catalog: where they sit and their current markup
  function components() {
    return built.filter((b) => b.el.isConnected).map((b) => {
      const prev = b.el.previousElementSibling;
      const next = b.el.nextElementSibling;
      const where = prev && !prev.closest('[data-lively-ui]') ? `after \`${selectorOf(prev)}\`` : next ? `before \`${selectorOf(next)}\`` : `inside \`${selectorOf(b.el.parentElement)}\``;
      const html = b.el.innerHTML.replace(/\sdata-lively-id="\d+"/g, '');
      return { from: b.item.id, name: b.item.name, library: b.item.lib, license: b.item.license, source: b.item.source, described: b.description, tailored: !!b.tailored, placement: where, html };
    });
  }

  function persist() {
    fetch(`${ENDPOINT}/session`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ page: location.pathname, updatedAt: new Date().toISOString(), changes: changes(), components: components(), libraries: loadedLibs.map((id) => ({ id, name: LIBS[id].name, license: LIBS[id].license, tags: LIBS[id].load.map(libTag) })), css: supportCss(), log }),
    }).catch(() => {});
  }

  function forClaude() {
    const list = changes();
    const comps = components();
    if (!list.length && !comps.length && !loadedLibs.length) return 'No Lively changes yet.';
    const lines = [];
    if (loadedLibs.length) {
      lines.push('Add these external libraries to the page (or install them with npm if the project uses a bundler):', '');
      for (const id of loadedLibs) lines.push(`- ${LIBS[id].name} (${LIBS[id].license}, ${LIBS[id].site})`, '```html', ...LIBS[id].load.map(libTag), ...(LIBS[id].init ? [`<script>${LIBS[id].init}</script>`] : []), '```');
      lines.push('');
    }
    if (comps.length) {
      lines.push('Add these new components (Tailwind CSS markup) to the page, converted to this project\'s framework and styling approach:', '');
      for (const c of comps) {
        lines.push(`### ${c.name} — ${c.placement}`, `Asked for: "${c.described}". Based on ${c.library} (${c.license}, ${c.source})${c.tailored ? ', tailored by Claude' : ''}.`, '```html', c.html, '```', '');
      }
    }
    const added = list.filter((c) => c.added);
    const edits = list.filter((c) => !c.added);
    if (added.length) {
      lines.push('Add these new elements to the source, matching this project\'s markup and styling approach:', '');
      for (const c of added) lines.push(`### New ${c.added} — ${c.placement}`, '```html', c.html, '```', '');
    }
    if (edits.length) {
      lines.push('Apply these Lively changes to the source (style changes in this project\'s own styling approach; "text" means rewrite that copy):', '');
      for (const c of edits) {
        lines.push(`- \`${c.selector}\` (${c.name}${c.text ? `, "${c.text.slice(0, 30)}"` : ''})`);
        for (const [p, { from, to }] of Object.entries(c.styles)) lines.push(`  - ${p}: ${from} → ${to}`);
      }
    }
    const extra = supportCss();
    if (extra) lines.push('', 'Supporting CSS (keyframes and hover effects):', '```css', extra, '```');
    return lines.join('\n');
  }

  // ---------------------------------------------------------------------------
  // UI (inside a shadow root so the page's CSS can't touch it)

  const pageStyle = document.createElement('style');
  pageStyle.id = 'lively-motion';
  pageStyle.textContent = motionCss();

  const host = document.createElement('div');
  host.setAttribute('data-lively-ui', '');
  const shadow = host.attachShadow({ mode: 'open' });
  const ICON = {
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    library: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
  };
  const svg = (name, size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg>`;

  shadow.innerHTML = `
  <style>
    :host { all: initial; }
    * { box-sizing: border-box; font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif; }
    .hl { position: fixed; pointer-events: none; z-index: 2147483000; border: 2px solid ${ACCENT}; border-radius: 10px;
      box-shadow: 0 0 0 4px rgba(139,108,255,.18); transition: left .12s, top .12s, width .12s, height .12s, opacity .18s; opacity: 0; }
    .hl.on { opacity: 1; }
    .hl span { position: absolute; top: -26px; left: -2px; background: ${ACCENT}; color: #fff; font-size: 11px; font-weight: 600;
      padding: 4px 8px; border-radius: 6px; white-space: nowrap; }
    .hl.whole { border-width: 2px; box-shadow: inset 0 0 0 4px rgba(139,108,255,.12); }
    .hl.whole span { top: 8px; left: 8px; }
    .hv { position: fixed; pointer-events: none; z-index: 2147482998; border: 1.5px dashed rgba(139,108,255,.75); border-radius: 8px; opacity: 0; transition: opacity .12s; }
    .hv.on { opacity: 1; }
    .sel { flex: none; max-width: 190px; display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 11px; border-radius: 999px; border: 0; cursor: pointer;
      background: rgba(139,108,255,.22); color: #fff; font-size: 12px; font-weight: 600; white-space: nowrap; }
    .sel:hover { background: rgba(139,108,255,.36); }
    .sel .dot { flex: none; width: 7px; height: 7px; border-radius: 2px; border: 1.5px solid #fff; }
    .sel.whole .dot { border-radius: 1px; width: 9px; height: 7px; }
    .sel-name { overflow: hidden; text-overflow: ellipsis; }
    .hud.hands .mic { background: #e5484d; }
    .hud.hands.heard .mic { box-shadow: 0 0 0 7px rgba(229,72,77,.35); }
    .convo { position: fixed; left: 16px; top: 44px; z-index: 2147483000; width: min(340px, calc(100vw - 32px)); max-height: min(46vh, 420px);
      display: flex; flex-direction: column; border-radius: 18px; font-size: 13px; opacity: 0; pointer-events: none; transform: translateY(8px);
      transition: opacity .2s, transform .25s cubic-bezier(.2,.8,.2,1); }
    .convo.on { opacity: 1; pointer-events: auto; transform: none; }
    .convo header { display: flex; align-items: center; gap: 8px; padding: 10px 10px 6px 14px; font-size: 12px; color: #c9c5e0; }
    .convo header b { flex: 1; color: #fff; font-weight: 600; }
    .convo .icon { width: 26px; height: 26px; }
    .live-dot { width: 8px; height: 8px; border-radius: 50%; background: #6b6785; }
    .convo.listening .live-dot { background: #e5484d; box-shadow: 0 0 0 4px rgba(229,72,77,.25); }
    .msgs { overflow: auto; padding: 4px 12px 12px; display: flex; flex-direction: column; gap: 8px; scrollbar-width: thin; }
    .m { line-height: 1.45; max-width: 92%; overflow-wrap: anywhere; }
    .m.you { align-self: flex-end; background: rgba(139,108,255,.32); color: #fff; padding: 7px 11px; border-radius: 14px 14px 4px 14px; }
    .m.you.live { background: rgba(139,108,255,.16); color: #e6defe; font-style: italic; }
    .m.lv { align-self: flex-start; color: #dcd8f0; padding: 0 2px; }
    .m.lv.busy::before { content: ''; display: inline-block; width: 9px; height: 9px; margin-right: 7px; border-radius: 50%; border: 2px solid rgba(255,255,255,.25); border-top-color: #fff; animation: spin .8s linear infinite; vertical-align: -1px; }
    .m.lv.bad { color: #fecaca; }
    .m .to { display: block; font-size: 11px; color: #9d98b8; margin-top: 2px; font-style: normal; }
    @keyframes spin { to { transform: rotate(1turn); } }
    .shimmer { position: fixed; pointer-events: none; z-index: 2147482999; overflow: hidden; opacity: 0; transition: opacity .2s; }
    .shimmer.on { opacity: 1; }
    .shimmer::after { content: ''; position: absolute; inset: 0; transform: translateX(-100%);
      background: linear-gradient(100deg, transparent 20%, rgba(255,255,255,.55) 50%, transparent 80%);
      animation: sweep 1.1s cubic-bezier(.4,0,.2,1) infinite; }
    @keyframes sweep { to { transform: translateX(100%); } }
    @media (prefers-reduced-motion: reduce) { .shimmer::after, .hud.live .mic { animation: none; } }
    .glass { background: rgba(22, 20, 34, .86); color: #f4f2ff; border: 1px solid rgba(255,255,255,.12);
      backdrop-filter: blur(18px) saturate(160%); -webkit-backdrop-filter: blur(18px) saturate(160%); box-shadow: 0 12px 40px rgba(10, 8, 30, .35); }
    .hud { position: fixed; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 2147483001;
      display: flex; align-items: center; gap: 8px; padding: 8px 10px 8px 8px; width: min(760px, calc(100vw - 32px));
      border-radius: 999px; font-size: 13px; }
    .mic { flex: none; width: 40px; height: 40px; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center;
      background: ${ACCENT}; color: #fff; transition: transform .15s, box-shadow .2s; touch-action: none; }
    @media (hover: hover) and (pointer: fine) { .mic:hover { transform: scale(1.05); } }
    .hud.live .mic { box-shadow: 0 0 0 6px rgba(139,108,255,.35); animation: pulse 1.2s ease-in-out infinite; }
    @keyframes pulse { 50% { box-shadow: 0 0 0 10px rgba(139,108,255,.12); } }
    .body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
    .line { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #c9c5e0; }
    .hud.live .line { color: #fff; }
    kbd { font: inherit; font-size: 11px; padding: 1px 5px; border-radius: 4px; background: rgba(255,255,255,.12); }
    .typed { width: 100%; background: transparent; border: 0; outline: 0; color: #fff; font-size: 14px; padding: 0; }
    .typed::placeholder { color: #9d98b8; }
    .chips { display: flex; gap: 4px; flex-wrap: nowrap; overflow: hidden; }
    .chips:empty { display: none; }
    .chip { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: rgba(139,108,255,.3); color: #e6defe; white-space: nowrap; }
    .icon { flex: none; width: 32px; height: 32px; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center;
      background: rgba(255,255,255,.08); color: #e6e3f5; }
    .icon:hover, .icon.on { background: rgba(255,255,255,.18); }
    .icon.on { color: #fff; box-shadow: inset 0 0 0 1px rgba(139,108,255,.8); }
    .bubble { position: fixed; z-index: 2147483002; max-width: 320px; padding: 12px; border-radius: 14px; font-size: 13px;
      opacity: 0; transform: translateY(6px) scale(.98); transition: opacity .2s, transform .25s cubic-bezier(.2,.8,.2,1); pointer-events: none; }
    .bubble.on { opacity: 1; transform: none; pointer-events: auto; }
    .bubble .q { font-weight: 600; margin-bottom: 8px; }
    .opts { display: flex; flex-wrap: wrap; gap: 6px; }
    .pill { font-size: 12px; font-weight: 600; padding: 6px 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,.16);
      background: rgba(255,255,255,.06); color: #fff; cursor: pointer; text-align: left; }
    .pill:hover, .pill.primary { background: ${ACCENT}; border-color: ${ACCENT}; }
    .hint { margin-top: 8px; font-size: 11px; color: #9d98b8; }
    .toast { position: fixed; left: 50%; bottom: 84px; transform: translateX(-50%) translateY(6px); z-index: 2147483003;
      font-size: 12px; padding: 8px 12px; border-radius: 10px; opacity: 0; line-height: 1.4;
      transition: opacity .2s, transform .2s cubic-bezier(0.23, 1, 0.32, 1); pointer-events: none; max-width: min(520px, calc(100vw - 32px)); }
    .toast.on { opacity: 1; transform: translateX(-50%); }
    .panel { position: fixed; left: 50%; bottom: 80px; z-index: 2147483001; width: min(620px, calc(100vw - 32px)); max-height: min(560px, calc(100vh - 120px));
      transform: translateX(-50%) translateY(10px) scale(.98); opacity: 0; pointer-events: none; border-radius: 18px;
      transition: opacity .2s, transform .25s cubic-bezier(.2,.8,.2,1); display: flex; flex-direction: column; overflow: hidden; font-size: 13px; }
    .panel.on { opacity: 1; transform: translateX(-50%); pointer-events: auto; }
    .panel header { display: flex; align-items: center; gap: 10px; padding: 14px 14px 10px 16px; }
    .panel h2 { margin: 0; font-size: 14px; font-weight: 700; flex: 1; }
    .panel .scroll { overflow: auto; padding: 0 16px 16px; }
    .search { width: 100%; padding: 9px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,.14); background: rgba(255,255,255,.06);
      color: #fff; font-size: 13px; outline: 0; }
    .search:focus { border-color: ${ACCENT}; }
    .panel[data-panel="library"] { left: auto; right: 16px; top: 16px; bottom: 16px; width: 340px; max-height: none; transform: translateX(24px); }
    .panel[data-panel="library"].on { transform: none; }
    .here { margin: 2px 0 6px; padding: 12px; border-radius: 12px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.1); }
    .here .k { font-size: 10.5px; text-transform: uppercase; letter-spacing: .08em; color: #9d98b8; font-weight: 600; }
    .here .nm { font-size: 16px; font-weight: 700; margin: 4px 0 2px; }
    .here .say { color: #c9c5e0; font-size: 12px; margin-top: 4px; }
    .here .say q { color: #fff; font-weight: 600; }
    .here .row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 7px; }
    .here .sub { margin-top: 12px; }
    .here .pill { font-weight: 500; }
    .chip { font: inherit; font-size: 11.5px; padding: 3px 9px; border-radius: 99px; background: rgba(255,255,255,.08); color: #dcd8f0; border: 0; cursor: pointer; }
    .chip:hover { background: rgba(255,255,255,.16); }
    .chip b { margin-left: 6px; opacity: .6; font-weight: 700; }
    .search { margin-top: 6px; }
    @media (max-width: 760px) {
      .panel[data-panel="library"] { top: auto; right: auto; left: 50%; bottom: 80px; width: min(620px, calc(100vw - 32px)); max-height: min(560px, calc(100vh - 120px)); transform: translateX(-50%) translateY(10px); }
      .panel[data-panel="library"].on { transform: translateX(-50%); }
    }
    .target-row { display: flex; align-items: center; gap: 8px; margin: 10px 0 2px; color: #c9c5e0; font-size: 12px; }
    .target-row b { color: #fff; font-weight: 600; }
    .target-row button { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; }
    .cat { margin-top: 14px; }
    .cat h3 { margin: 0 0 8px; font-size: 11px; text-transform: uppercase; letter-spacing: .08em; color: #9d98b8; font-weight: 600; }
    .cat .opts .pill { font-weight: 500; }
    .cat .opts .pill b { font-weight: 700; }
    .empty { color: #9d98b8; padding: 16px 0; }
    .field { display: flex; flex-direction: column; gap: 6px; margin-top: 14px; }
    .field label { font-size: 12px; font-weight: 600; color: #c9c5e0; }
    .field input, .field select { padding: 9px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,.14); background: rgba(255,255,255,.06);
      color: #fff; font-size: 13px; outline: 0; }
    .field select option { color: #111; }
    .row { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
    .btn { padding: 8px 14px; border-radius: 10px; border: 0; font-size: 13px; font-weight: 600; cursor: pointer; background: ${ACCENT}; color: #fff; }
    .btn.quiet { background: rgba(255,255,255,.08); color: #e6e3f5; }
    .btn:disabled { opacity: .5; cursor: default; }
    .status { margin-top: 12px; padding: 10px 12px; border-radius: 10px; background: rgba(255,255,255,.06); color: #e6e3f5; font-size: 12px; line-height: 1.5; }
    .status.ok { background: rgba(34,197,94,.14); color: #bbf7d0; }
    .status.bad { background: rgba(239,68,68,.14); color: #fecaca; }
    .muted { color: #9d98b8; font-size: 12px; line-height: 1.5; margin: 8px 0 0; }
    .builder { position: fixed; left: 50%; z-index: 2147483001; width: min(620px, calc(100vw - 32px)); border-radius: 22px; padding: 18px;
      opacity: 0; pointer-events: none; transform: translate(-50%, 12px) scale(.98); bottom: 80px;
      transition: opacity .25s, transform .45s cubic-bezier(.2,.8,.2,1), bottom .45s cubic-bezier(.2,.8,.2,1), padding .3s; }
    .builder.on { opacity: 1; pointer-events: auto; transform: translate(-50%, 0); }
    .builder.center { bottom: 50%; transform: translate(-50%, 50%); padding: 28px; }
    .builder.center.on { transform: translate(-50%, 50%); }
    .builder h2 { margin: 0 0 6px; font-size: 22px; font-weight: 700; letter-spacing: -.01em; }
    .builder .lede { margin: 0 0 16px; color: #c9c5e0; font-size: 13px; line-height: 1.5; }
    .builder:not(.center) .b-head, .builder:not(.center) .b-chips { display: none; }
    .b-input { display: flex; gap: 8px; align-items: center; padding: 6px 6px 6px 14px; border-radius: 14px; border: 1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.06); }
    .b-talk { display: inline-flex; align-items: center; gap: 6px; }
    .b-input:focus-within { border-color: ${ACCENT}; box-shadow: 0 0 0 4px rgba(139,108,255,.2); }
    .b-text { flex: 1; min-width: 0; background: transparent; border: 0; outline: 0; color: #fff; font-size: 15px; padding: 8px 0; }
    .b-text::placeholder { color: #9d98b8; }
    .b-alts { display: flex; gap: 6px; margin-top: 10px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
    .b-alts:empty { display: none; }
    .b-alts .pill { white-space: nowrap; font-weight: 500; }
    .b-alts .pill.primary b { color: #fff; }
    .b-alts .lib { color: #b6b0d3; font-weight: 500; }
    .b-chips { margin-top: 16px; }
    .b-chips .label { font-size: 11px; text-transform: uppercase; letter-spacing: .08em; color: #9d98b8; font-weight: 600; margin-bottom: 8px; }
    .b-foot { margin-top: 12px; font-size: 11px; color: #9d98b8; display: flex; gap: 12px; flex-wrap: wrap; }
    .b-status { margin-left: auto; color: #c9c5e0; }
    @media (max-width: 640px) { .sel { max-width: 110px; } }
    @media (max-width: 520px) { .hud { bottom: 12px; } .line .keys { display: none; } .panel, .builder { bottom: 72px; } .builder.center { padding: 20px; } }
  </style>

  <section class="builder glass">
    <div class="b-head">
      <h2>What are we building?</h2>
      <p class="lede">Just talk, like you would to a chat assistant: “a landing page for a coffee shop”, “add a pricing table”, “make the heading bigger”. It builds as you speak. Click anything to talk about it; <kbd>Esc</kbd> means the whole screen.</p>
    </div>
    <div class="b-input">
      <input class="b-text" placeholder="e.g. a pricing table with three tiers" autocomplete="off" spellcheck="false">
      <button class="btn b-go">Build</button>
      <button class="btn quiet b-talk" title="Talk hands-free: describe it and it builds as you speak">${svg('mic', 14)} Talk</button>
    </div>
    <div class="b-alts"></div>
    <div class="b-chips">
      <div class="label">Try</div>
      <div class="opts"></div>
    </div>
    <div class="b-foot"><span>Tap <b>Talk</b> or double-tap <kbd>⌥</kbd> for hands-free · hold <kbd>⌥</kbd> to push-to-talk</span><span><kbd>Enter</kbd> keeps it</span><span><kbd>Esc</kbd> closes</span><span class="b-status"></span></div>
  </section>
  <div class="hv"></div>
  <div class="hl"><span></span></div>
  <section class="convo glass"><header><span class="live-dot"></span><b>Conversation</b><button class="icon convo-close" title="Hide">${svg('close', 12)}</button></header><div class="msgs"></div></section>
  <div class="shimmer"></div>
  <div class="bubble glass"><div class="q"></div><div class="opts"></div><div class="hint">Click one, or hold ⌥ and say it</div></div>
  <div class="toast glass"></div>

  <section class="panel glass" data-panel="library">
    <header><h2>Library</h2><button class="icon close" title="Close">${svg('close', 14)}</button></header>
    <div class="scroll">
      <div class="here"></div>
      <input class="search" placeholder="Search phrases — glass, bounce, hover, serif…">
      <div class="cats"></div>
    </div>
  </section>

  <section class="panel glass" data-panel="settings">
    <header><h2>Settings</h2><button class="icon close" title="Close">${svg('close', 14)}</button></header>
    <div class="scroll">
      <p class="muted">Lively's library handles common phrases instantly. Anything it doesn't know goes to an AI model — pick a provider and add its API key to turn that on.</p>
      <div class="field">
        <label for="lv-provider">AI provider</label>
        <select id="lv-provider" class="provider"><option value="anthropic">Anthropic (Claude)</option><option value="openai">OpenAI</option></select>
      </div>
      <div class="field">
        <label for="lv-key" class="key-label">Anthropic API key</label>
        <input id="lv-key" class="key" type="password" placeholder="sk-ant-…" autocomplete="off" spellcheck="false">
      </div>
      <div class="row"><button class="btn save">Save key</button><button class="btn quiet remove">Remove key</button></div>
      <div class="field">
        <label for="lv-model">Model</label>
        <select id="lv-model" class="model"></select>
      </div>
      <div class="status">Checking…</div>
      <p class="muted key-help">The key is checked with the provider, then saved only on this machine in Lively's <code>config.json</code> (git-ignored). The page never reads it back. Without one, Lively uses <code>ANTHROPIC_API_KEY</code> / <code>OPENAI_API_KEY</code> from the environment if set. An OpenAI key also turns on voice in the desktop app (speech to text).</p>
    </div>
  </section>

  <div class="hud glass">
    <button class="mic" title="Hold to talk, or tap to talk hands-free">${svg('mic', 18)}</button>
    <div class="body">
      <div class="line"><span class="keys">Click something, hold <kbd>⌥</kbd> and talk · <kbd>Esc</kbd> = whole screen</span></div>
      <input class="typed" placeholder="Describe a change, e.g. make this bigger and glassy" hidden>
      <div class="chips"></div>
    </div>
    <button class="sel whole" title="What you're talking about. Click anything on the page to change it; Esc for the whole screen"><span class="dot"></span><span class="sel-name">Whole screen</span></button>
    <button class="icon undo" title="Undo (⌘⌥Z)">${svg('undo')}</button>
    <button class="icon open-builder" title="Build a component">${svg('plus')}</button>
    <button class="icon open-library" title="Phrase library">${svg('library')}</button>
    <button class="icon open-settings" title="Settings">${svg('settings')}</button>
    <button class="icon copy" title="Copy changes for Claude">${svg('copy')}</button>
  </div>`;
  const $ = (s) => shadow.querySelector(s);
  const ui = { hl: $('.hl'), hlLabel: $('.hl span'), shimmer: $('.shimmer'), bubble: $('.bubble'), hud: $('.hud'),
    line: $('.line'), typed: $('.typed'), chips: $('.chips'), mic: $('.mic'), toast: $('.toast'),
    hv: $('.hv'), sel: $('.sel'), selName: $('.sel-name'), convo: $('.convo'), msgs: $('.msgs') };
  const idleLine = ui.line.innerHTML;

  let toastTimer;
  function toast(msg, ms = 2600) {
    ui.toast.textContent = msg;
    ui.toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove('on'), ms);
  }

  function place(box, el) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    Object.assign(box.style, { left: `${r.left - 3}px`, top: `${r.top - 3}px`, width: `${r.width + 6}px`, height: `${r.height + 6}px`, borderRadius: cs.borderTopLeftRadius });
  }

  // Overlays follow their element every frame, so they ride along while it morphs.
  let shimmerEl = null;
  let bubbleEl = null;
  let openPanel = null;
  let picking = false;
  let pinned = false; // the side panel's target stays put instead of following the pointer
  // The selection: what "this" and "it" mean. Clicking an element selects it and it stays selected
  // until something else is clicked; Escape selects the whole screen. Speaking always acts on it.
  const selection = () => (lastTarget && lastTarget.isConnected && !lastTarget.closest?.('[data-lively-ui]') ? lastTarget : root());
  const isWhole = (el) => el === root() || el === document.body || el === document.documentElement;
  function select(el, quiet) {
    lastTarget = el && !isWhole(el) ? el : root();
    pinned = true;
    if (S) {
      S.target = lastTarget;
      S.chain = chainFrom(lastTarget);
      S.chainIdx = 0;
      S.key = '';
      if (S.text) onText(S.text);
    }
    renderHere();
    renderSel();
    if (!quiet && !REDUCED) ui.hl.animate([{ scale: '1.015' }, { scale: '1' }], { duration: 220, easing: EASE });
  }
  function selName(el = selection()) {
    if (isWhole(el)) return 'the whole screen';
    const nm = nameOf(el);
    return `the ${nm.say}`;
  }
  function renderSel() {
    const el = selection();
    ui.selName.textContent = isWhole(el) ? 'Whole screen' : nameOf(el).say;
    ui.sel.classList.toggle('whole', isWhole(el));
  }

  function frame() {
    const live = S ? S.target : null;
    const sel = picking ? null : live || selection();
    const whole = !sel || isWhole(sel);
    ui.hl.classList.toggle('on', !!sel);
    ui.hl.classList.toggle('whole', whole);
    if (sel && whole) {
      Object.assign(ui.hl.style, { left: '6px', top: '6px', width: `${innerWidth - 12}px`, height: `${innerHeight - 12}px`, borderRadius: '14px' });
      if (ui.hlLabel.textContent !== 'Whole screen') ui.hlLabel.textContent = 'Whole screen';
    } else if (sel && sel.isConnected) {
      place(ui.hl, sel);
      const nm = nameOf(sel);
      const label = `${nm.say}${nm.kind !== nm.say && !nm.say.endsWith(nm.kind) ? ` · ${nm.kind}` : ''}`;
      if (ui.hlLabel.textContent !== label) ui.hlLabel.textContent = label;
    }
    // A faint outline on whatever a click would select
    const cand = hovered && hovered.isConnected && hovered !== host && !hovered.closest?.('[data-lively-ui]') ? componentize(hovered) : null;
    const showHv = cand && cand !== sel && !isWhole(cand) && (!S || S.handsFree);
    ui.hv.classList.toggle('on', !!showHv);
    if (showHv) place(ui.hv, cand);
    ui.shimmer.classList.toggle('on', !!shimmerEl);
    if (shimmerEl) place(ui.shimmer, shimmerEl);
    if (ui.bubble.classList.contains('on')) positionBubble();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function positionBubble() {
    const b = ui.bubble.getBoundingClientRect();
    let left;
    let top;
    if (bubbleEl && bubbleEl.isConnected) {
      const r = bubbleEl.getBoundingClientRect();
      left = r.left + r.width / 2 - b.width / 2;
      top = r.bottom + 12;
      if (top + b.height > innerHeight - 90) top = r.top - b.height - 12;
      top = Math.min(Math.max(12, top), innerHeight - b.height - 90);
    } else {
      left = innerWidth / 2 - b.width / 2;
      top = innerHeight - b.height - 90;
    }
    ui.bubble.style.left = `${Math.min(Math.max(12, left), innerWidth - b.width - 12)}px`;
    ui.bubble.style.top = `${top}px`;
  }

  let bubbleOpts = [];
  function ask(question, options, el) {
    bubbleOpts = options;
    bubbleEl = el;
    $('.bubble .q').textContent = question;
    const wrap = $('.bubble .opts');
    wrap.innerHTML = '';
    options.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = `pill${o.current ? ' primary' : ''}`;
      b.textContent = o.label;
      b.onclick = () => pickOption(i);
      wrap.appendChild(b);
    });
    ui.bubble.classList.add('on');
  }
  function closeBubble() {
    ui.bubble.classList.remove('on');
    bubbleOpts = [];
  }
  function pickOption(i) {
    const o = bubbleOpts[i];
    closeBubble();
    if (o) o.pick();
  }

  function setChips(cmds) {
    const counts = [];
    for (const c of cmds) {
      const last = counts[counts.length - 1];
      if (last && last.label === c.label) last.n++;
      else counts.push({ label: c.label, n: 1 });
    }
    ui.chips.innerHTML = counts.map((c) => `<span class="chip">${c.label}${c.n > 1 ? ` ×${c.n}` : ''}</span>`).join('');
  }

  // ---------------------------------------------------------------------------
  // Panels: phrase library + settings

  function togglePanel(name, focus = true) {
    openPanel = openPanel === name ? null : name;
    if (name === 'library') try { localStorage.setItem('lively:library', openPanel === 'library' ? '1' : '0'); } catch {}
    if (openPanel && builderMode && !preview && !isEmptyPage()) setBuilder(null);
    for (const p of shadow.querySelectorAll('.panel')) p.classList.toggle('on', p.dataset.panel === openPanel);
    $('.open-library').classList.toggle('on', openPanel === 'library');
    $('.open-settings').classList.toggle('on', openPanel === 'settings');
    if (openPanel === 'library') { renderLibrary(); if (focus) $('.search').focus(); }
    if (openPanel === 'settings') loadSettings();
  }

  const escHtml = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // Effects and basics that suit what's being pointed at
  const GROUP_FX = new Set(['sliding-highlight-pill', 'deck-swap', 'focus-spy', 'edge-marquee']);
  function suggestFor(kind, container) {
    const cats = /heading|paragraph|text|label|quote/.test(kind) ? ['text', 'load-in', 'scroll'] : /button|link/.test(kind) ? ['hover', 'feedback', 'border'] : /image|figure|video|icon/.test(kind) ? ['hover', 'load-in', 'scroll', 'cursor'] : /card|list item|box|form|input/.test(kind) ? ['hover', 'border', 'load-in'] : ['background', 'scroll', 'cursor', 'load-in'];
    // Effects that work on a group's children (deck swap, sliding pill) only suit containers
    const fxs = Object.values(FX).filter((d) => cats.includes(d.category) && d.example && (container || !GROUP_FX.has(d.name))).sort((a, b) => cats.indexOf(a.category) - cats.indexOf(b.category)).slice(0, 8);
    return [...fxs.map((d) => ({ label: d.label, say: d.example })), { label: 'Bigger', say: 'make it a bit bigger' }, { label: 'Fade in', say: 'fade it in' }];
  }

  function renderHere() {
    const box = $('.here');
    if (!box || openPanel !== 'library') return;
    const el = lastTarget && lastTarget.isConnected ? lastTarget : root();
    const nm = isWhole(el) ? { say: 'whole screen', kind: 'page' } : nameOf(el);
    const fxOn = [...new Set([el, ...el.querySelectorAll('[data-lv-fx]')].flatMap((n) => (n.getAttribute('data-lv-fx') || '').split(' ')).filter((t) => FX[t]))];
    const parts = [...el.children].filter(isBoxy).slice(0, 10);
    const textual = /heading|paragraph|text|button|link|label|list item/.test(nm.kind);
    const container = parts.length > 0;
    box.innerHTML = `
      <div class="k">Talking about · ${escHtml(isWhole(el) ? 'whole screen' : nm.kind)}</div>
      <div class="nm">${escHtml(nm.say[0].toUpperCase() + nm.say.slice(1))}</div>
      <div class="say">${isWhole(el) ? 'Click anything on the page to talk about just that.' : `Call it <q>the ${escHtml(nm.say)}</q> or just <q>it</q> — it stays selected until you click something else. <kbd>Esc</kbd> for the whole screen.`}</div>
      ${fxOn.length ? `<div class="sub"><div class="k">Effects on it</div><div class="row">${fxOn.map((t) => `<button class="chip" data-unfx="${t}" title="Remove this effect">${escHtml(FX[t].label)}<b>×</b></button>`).join('')}</div>
        <div class="say">Say <q>remove the ${escHtml(FX[fxOn[0]].label.toLowerCase())}</q>, <q>make the effect stronger</q> or <q>slower</q></div></div>` : ''}
      ${parts.length ? `<div class="sub"><div class="k">Its parts</div><div class="row">${parts.map((p, i) => `<button class="chip" data-part="${i}" title="Pin this part">${escHtml(nameOf(p).say)}</button>`).join('')}</div></div>` : ''}
      <div class="sub"><div class="k">Try on it</div><div class="row">${suggestFor(nm.kind, container).map((x) => `<button class="pill" data-say="${escHtml(x.say)}" title="Click to try it"><b>${escHtml(x.label)}</b> · “${escHtml(x.say)}”</button>`).join('')}</div>
        <div class="say">${textual ? 'Say <q>change the text to …</q> to rewrite it. ' : ''}${container ? 'Say <q>add a heading that says …</q> or <q>add a button</q> to put something inside.' : 'Say <q>add a box below this</q> to add something next to it.'}</div></div>
      <div class="row" style="margin-top:12px">${!isWhole(el) ? '<button class="pill" data-up="1">Select its container</button><button class="pill" data-whole="1">Whole screen</button>' : ''}</div>`;
  }

  function renderLibrary() {
    renderHere();
    const q = $('.search').value.trim().toLowerCase();
    const groups = new Map();
    for (const r of LIBRARY) {
      if (!r.ex) continue;
      if (q && !`${r.cat} ${r.label} ${r.ex}`.toLowerCase().includes(q)) continue;
      if (!groups.has(r.cat)) groups.set(r.cat, []);
      groups.get(r.cat).push(r);
    }
    const cats = $('.cats');
    cats.innerHTML = groups.size ? '' : '<div class="empty">No phrases match — Claude will still try anything you say.</div>';
    for (const [cat, rules] of groups) {
      const box = document.createElement('div');
      box.className = 'cat';
      box.innerHTML = `<h3>${cat}</h3><div class="opts"></div>`;
      for (const r of rules) {
        const b = document.createElement('button');
        b.className = 'pill';
        b.innerHTML = `<b>${r.label}</b> · “${r.ex}”`;
        b.title = r.meta ? 'Say this while editing' : 'Try it on the selected element';
        b.onclick = () => {
          if (r.meta === 'undo') return undo();
          if (r.meta === 'replay') return replay();
          if (r.meta) return toast(`Say “${r.ex}” while you hold ⌥`);
          if (!apply(r.ex, lastTarget || root())) toast('Nothing to change there');
          renderLibrary();
        };
        box.querySelector('.opts').appendChild(b);
      }
      cats.appendChild(box);
    }
  }

  async function loadSettings(payload) {
    const status = $('.status');
    try {
      const res = await fetch(`${ENDPOINT}/config`, payload ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) } : {});
      const data = await res.json();
      if (!res.ok) {
        status.className = 'status bad';
        status.textContent = data.error || 'Couldn\'t save that.';
        return false;
      }
      const select = $('.model');
      select.innerHTML = data.models.map((m) => `<option value="${m.id}"${m.id === data.model ? ' selected' : ''}>${m.label}</option>`).join('');
      const openai = data.provider === 'openai';
      const who = openai ? 'OpenAI' : 'Claude';
      $('.provider').value = data.provider || 'anthropic';
      $('.key-label').textContent = openai ? 'OpenAI API key' : 'Anthropic API key';
      $('.key').placeholder = openai ? 'sk-…' : 'sk-ant-…';
      cloudVoice = !!data.voice;
      status.className = `status${data.source ? ' ok' : ''}`;
      status.textContent = data.source === 'settings' ? `${who} is on — using your saved key (${data.hint}).`
        : data.source === 'environment' ? `${who} is on — using the key from the server's environment. Saving one here takes priority.`
          : `No key yet. Library phrases work; add a key so ${who} can handle the rest.`;
      $('.remove').disabled = data.source !== 'settings';
      return true;
    } catch {
      status.className = 'status bad';
      status.textContent = 'Can\'t reach the Lively server. Settings need `npm run dev` (or server.js) running.';
      return false;
    }
  }

  // ---------------------------------------------------------------------------
  // Builder: describe a component, the closest catalog match morphs into the page

  const built = []; // { el, item, description, tailored }
  const SUGGESTIONS = ['A hero section with a signup button', 'A pricing table with three tiers', 'A login form', 'Testimonials from customers', 'A feature grid', 'An FAQ', 'A newsletter signup', 'A footer with links'];
  const BUILD_NOUNS = /\b(section|hero|header|navbar|nav bar|navigation|footer|pricing|table|form|login|log in|sign ?in|sign ?up|signup|card|cards|testimonials?|faq|features?|grid|gallery|modal|dialog|banner|cta|call to action|newsletter|team|stats|blog|product|cart|sidebar|tabs|timeline|stepper|alert|toast|avatar|list|menu|dropdown|pagination|breadcrumbs?|carousel|empty state|404|page|panel|widget|component|block|accordion|contact|chat|calendar|profile|dashboard|search bar|website|site|landing|portfolio|app|homepage|home page|store|shop)\b/i;
  const BUILD_RE = /^\s*(?:(?:can you|could you|please|let's|lets|now)\s+)*(?:add|insert|build|create|make|design|put in|give me|i want|i need|we need|drop in|show me)\s+(?:me\s+|us\s+)?(?:a|an|some|another)\s+(.{3,})$/i;
  let twReady = null;
  let preview = null; // { slot, item, results, description }
  let builderMode = null; // 'center' | 'docked' | null
  let searchSeq = 0;
  let searchTimer = null;
  const searchCache = new Map();

  function ensureTailwind() {
    twReady ||= (async () => {
      const theme = await fetch(`${ENDPOINT}/catalog/theme.css`).then((r) => (r.ok ? r.text() : '')).catch(() => '');
      const tw = document.createElement('style');
      tw.type = 'text/tailwindcss';
      tw.id = 'lively-tailwind';
      // Theme + utilities only: no preflight, so the page's own styles stay as they are
      tw.textContent = `@import "tailwindcss/theme.css";\n@import "tailwindcss/utilities.css";\n@custom-variant dark (&:where(.dark, .dark *));\n${theme}`;
      const base = document.createElement('style');
      base.id = 'lively-component-base';
      base.textContent = `[data-lv-component] :where(*, ::before, ::after) { box-sizing: border-box; border: 0 solid; }
[data-lv-component] :where(h1, h2, h3, h4, h5, h6, p, ul, ol, figure, blockquote, dl, dd) { margin: 0; font-size: inherit; font-weight: inherit; }
[data-lv-component] :where(ul, ol) { list-style: none; padding: 0; }
[data-lv-component] :where(img, svg, video, canvas) { display: block; max-width: 100%; height: auto; }
[data-lv-component] :where(button, input, select, textarea) { font: inherit; color: inherit; background: transparent; margin: 0; padding: 0; }
[data-lv-component] :where(button) { cursor: pointer; }
[data-lv-component] :where(a) { color: inherit; text-decoration: inherit; }
[data-lv-component] { font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif; line-height: 1.5; }`;
      document.head.append(tw, base);
      await new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = TAILWIND_CDN;
        s.onload = resolve;
        s.onerror = () => { toast('Couldn\'t load Tailwind from jsDelivr — components will look unstyled'); resolve(); };
        document.head.appendChild(s);
      });
    })();
    return twReady;
  }

  // Catalog markup is ours, Claude's is generated: either way, no scripts or inline handlers
  function sanitize(html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    for (const bad of t.content.querySelectorAll('script, iframe, object, embed, link, meta, base')) bad.remove();
    for (const el of t.content.querySelectorAll('*')) {
      for (const a of [...el.attributes]) {
        if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) el.removeAttribute(a.name);
      }
    }
    return t.innerHTML;
  }

  async function search(q) {
    if (searchCache.has(q)) return searchCache.get(q);
    const res = await fetch(`${ENDPOINT}/components?q=${encodeURIComponent(q)}&limit=6`).then((r) => r.json()).catch(() => ({ results: [] }));
    searchCache.set(q, res.results || []);
    return res.results || [];
  }

  // Background tabs pause frames and animations, so every wait also has a timer
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const frames = () => Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), sleep(80)]);
  const settle = () => frames().then(() => sleep(40));
  const done = (anim) => Promise.race([anim.finished.catch(() => {}), sleep(anim.effect.getTiming().duration + 150)]);

  // Swap a container's content with a crossfade while its height morphs
  async function swapContent(box, html) {
    const oldH = box.getBoundingClientRect().height;
    const old = box.firstElementChild;
    const next = document.createElement('div');
    next.innerHTML = sanitize(html);
    const pos = getComputedStyle(box).position;
    if (pos === 'static') box.style.position = 'relative';
    if (old) Object.assign(old.style, { position: 'absolute', inset: '0 0 auto 0', pointerEvents: 'none' });
    box.appendChild(next);
    await settle(); // let Tailwind compile the new classes before measuring
    const newH = next.getBoundingClientRect().height;
    box.style.overflow = 'hidden';
    const grow = box.animate([{ height: `${oldH}px` }, { height: `${newH}px` }], { duration: DUR, easing: EASE });
    next.animate([{ opacity: 0, transform: 'translateY(12px) scale(.985)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: DUR, easing: EASE });
    if (old) old.animate([{ opacity: 1 }, { opacity: 0, filter: 'blur(6px)' }], { duration: DUR * 0.6, easing: 'ease-out', fill: 'forwards' });
    await done(grow);
    if (old && old.parentNode === box) old.remove();
    box.style.overflow = '';
    if (pos === 'static') box.style.position = '';
  }

  function isEmptyPage() {
    const r = root();
    // Built components count even mid-animation (height can still be 0 while they grow in)
    return ![...r.children].some((c) => !c.closest('[data-lively-ui]') && !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(c.tagName)
      && !c.hasAttribute('data-lv-preview') && (c.hasAttribute('data-lv-component') || c.getBoundingClientRect().height > 0));
  }

  // Where a new component goes: navs at the top, footers at the bottom, everything else after what you last touched
  function placement(item) {
    const r = root();
    const cat = `${item.category} ${item.name}`.toLowerCase();
    const kids = [...r.children].filter((c) => !c.hasAttribute('data-lv-preview'));
    if (/nav|header/.test(cat)) return { parent: r, before: kids[0] || null };
    if (/footer/.test(cat)) return { parent: r, before: null };
    // Heroes go to the top, just under any navigation
    if (/hero|jumbotron|banner/.test(cat)) return { parent: r, before: kids.find((c) => !/nav|header/i.test(`${c.tagName} ${c.getAttribute('data-lv-component') || ''} ${c.className}`)) || null };
    let anchor = lastTarget && r.contains(lastTarget) && lastTarget !== r ? lastTarget : null;
    while (anchor && anchor.parentElement !== r) anchor = anchor.parentElement;
    return { parent: r, before: anchor ? anchor.nextElementSibling : null };
  }

  async function showPreview(item, results, description) {
    await ensureTailwind();
    if (preview && preview.item.id === item.id) { preview.results = results; preview.description = description; return; }
    if (!preview) {
      const slot = document.createElement('div');
      slot.setAttribute('data-lv-component', item.id);
      slot.setAttribute('data-lv-preview', '');
      const { parent, before } = placement(item);
      parent.insertBefore(slot, before);
      preview = { slot, item, results, description };
      slot.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' });
    } else {
      Object.assign(preview, { item, results, description });
      preview.slot.setAttribute('data-lv-component', item.id);
    }
    if (builderMode !== 'docked') setBuilder('docked', false);
    renderAlts();
    await swapContent(preview.slot, item.html);
  }

  function dropPreview() {
    if (!preview) return;
    const { slot } = preview;
    preview = null;
    renderAlts();
    collapse(slot);
  }

  function collapse(el) {
    const h = el.getBoundingClientRect().height;
    el.style.overflow = 'hidden';
    done(el.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0, filter: 'blur(6px)' }], { duration: DUR * 0.8, easing: EASE })).then(() => el.remove());
  }

  function removeBuilt(b) {
    const i = built.indexOf(b);
    if (i >= 0) built.splice(i, 1);
    collapse(b.el);
    persist();
    if (isEmptyPage()) setTimeout(() => { if (isEmptyPage()) setBuilder('center'); }, DUR);
  }

  // Live: called on every keystroke / partial transcript
  function describeLive(text) {
    const q = text.trim();
    clearTimeout(searchTimer);
    if (q.length < 3) { $('.b-status').textContent = ''; return; }
    searchTimer = setTimeout(async () => {
      const seq = ++searchSeq;
      const results = await search(q);
      if (seq !== searchSeq) return;
      $('.b-status').textContent = results.length ? `${results.length} matches` : 'No match yet — keep describing';
      if (results.length) showPreview(results[0], results, q);
    }, 160);
  }

  // "a pricing table with three tiers" -> "pricing table"
  function shortName(text) {
    const t = text.toLowerCase().replace(/^\s*(?:(?:an?|some|the|another)\s+)/, '').split(/\s+(?:with|for|that|which|where|showing|about|and|in|on|using|like)\s+/)[0];
    return t.split(/\s+/).slice(0, 4).join(' ') || 'component';
  }

  // A component made from scratch (no catalog match) still needs an item for the hand-off
  const GENERATED = { id: 'generated', name: 'Generated', lib: 'AI', license: 'yours', source: null, category: 'generated', html: '' };

  // Nothing in the catalog matched: an empty slot the model writes into
  async function blankPreview(text) {
    await ensureTailwind();
    if (preview) return;
    const slot = document.createElement('div');
    slot.setAttribute('data-lv-component', 'generated');
    slot.setAttribute('data-lv-preview', '');
    slot.style.minHeight = '120px';
    const { parent, before } = placement({ category: 'generated', name: text });
    parent.insertBefore(slot, before);
    preview = { slot, item: { ...GENERATED, name: text.slice(0, 60) }, results: [], description: text };
    slot.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' });
  }

  // Keep what's previewed (or find something for `text`) and have the model write the real thing
  async function keepPreview(m, said) {
    clearTimeout(searchTimer);
    const text = (said || $('.b-text').value).trim() || preview?.description || '';
    if (said && preview && preview.description !== said) preview.description = said;
    if (!preview && text.length >= 3) {
      const results = await search(text);
      if (results.length) await showPreview(results[0], results, text);
      else await blankPreview(text);
    }
    if (!preview) {
      tell(m, 'Tell me what to build — e.g. "a pricing table with three tiers".', 'bad');
      return toast('Describe a component first — e.g. "a pricing table"');
    }
    const { slot, item } = preview;
    preview = null;
    slot.removeAttribute('data-lv-preview');
    const b = { el: slot, item, description: text, tailored: false };
    // Named after what was asked for, so "the pricing table" finds it later
    if (!slot.dataset.livelyName) slot.dataset.livelyName = shortName(text);
    built.push(b);
    actions.push({ built: b });
    version++;
    log.push({ at: new Date().toISOString(), said: `build: ${text}`, from: item.id });
    select(slot, true);
    $('.b-text').value = '';
    $('.b-text').placeholder = 'Add another — e.g. a footer with links';
    renderAlts();
    persist();
    // Spoken builds put the builder away so the page has the room; typed ones keep it for the next
    if (m && builderMode) setBuilder(null);
    tell(m, fromScratch(b) ? `Building ${text}…` : `Building ${text} (starting from ${item.name})…`, 'busy');
    await tailor(b, m);
  }

  // The model's HTML arrives as it's written; show it as it comes
  function cleanHtml(raw) {
    let h = raw.replace(/^\s*```(?:html)?\s*/i, '').replace(/\s*```\s*$/, '');
    const err = h.indexOf('<!--lively-error');
    if (err >= 0) h = h.slice(0, err);
    // Drop a half-written tag at the end
    const lt = h.lastIndexOf('<');
    if (lt > h.lastIndexOf('>')) h = h.slice(0, lt);
    return h;
  }

  function pageOutline() {
    return {
      sections: [...root().children].filter((c) => !c.closest('[data-lively-ui]') && isBoxy(c)).slice(0, 20).map((c) => nameOf(c).say),
      built: built.filter((b) => b.el.isConnected).map((b) => b.description).slice(-10),
    };
  }

  // Inner HTML of a slot without the wrapper div swapContent/streamInto put around it
  function contentOf(slot) {
    const only = slot.children.length === 1 ? slot.firstElementChild : null;
    return (only && only.tagName === 'DIV' && !only.attributes.length ? only.innerHTML : slot.innerHTML).replace(/\sdata-lively-id="\d+"/g, '');
  }

  // Stream generated HTML into a slot. What's there stays until the new HTML has enough to show,
  // then the new one takes over and keeps growing as the model writes.
  async function streamInto(box, body) {
    const res = await fetch(`${ENDPOINT}/compose`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...body, stream: true, page: pageOutline() }),
    });
    if (!res.ok || !/^text\/plain/.test(res.headers.get('content-type') || '')) {
      const data = await res.json().catch(() => ({}));
      throw Object.assign(new Error(data.error || 'Couldn\'t build that one'), { code: data.code });
    }
    await ensureTailwind();
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    const old = [...box.children];
    const oldH = box.getBoundingClientRect().height;
    const enough = old.length ? Math.min(600, contentOf(box).length * 0.25) : 1;
    let raw = '';
    let next = null;
    let shown = '';
    let last = 0;
    const paint = (final) => {
      const h = cleanHtml(raw);
      if (h === shown || (!next && !final && h.length < enough)) return;
      if (!next) {
        next = document.createElement('div');
        box.style.minHeight = `${Math.min(oldH, innerHeight)}px`;
        for (const o of old) o.remove();
        box.appendChild(next);
        if (!REDUCED) next.animate([{ opacity: 0.2, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 320, easing: EASE });
      }
      next.innerHTML = sanitize(h);
      shown = h;
    };
    for (;;) {
      const { done: finished, value } = await reader.read();
      if (finished) break;
      raw += decoder.decode(value, { stream: true });
      if (performance.now() - last > 110) { last = performance.now(); paint(false); }
    }
    raw += decoder.decode();
    const err = raw.match(/<!--lively-error (.*?)-->/);
    if (err) {
      let info = {};
      try { info = JSON.parse(err[1]); } catch {}
      if (!next) throw Object.assign(new Error(info.error || 'Couldn\'t build that one'), { code: info.code });
    }
    paint(true);
    if (!cleanHtml(raw).trim()) throw new Error('The model sent back nothing — try saying it another way');
    // Settle the height from what it was holding to what the content needs
    await settle();
    const from = box.getBoundingClientRect().height;
    box.style.minHeight = '';
    const to = box.getBoundingClientRect().height;
    if (Math.abs(from - to) > 2 && !REDUCED) await done(box.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: DUR, easing: EASE }));
    return cleanHtml(raw);
  }

  // Whole pages are better written fresh than stretched from one catalog section
  const fromScratch = (b) => b.item.id === 'generated' || /\b(page|website|site|landing|portfolio|homepage|app)\b/i.test(b.description);

  // With a key, the model rewrites the picked component (or writes one from scratch) to match
  let warnedNoKey = false;
  async function tailor(b, m) {
    shimmerEl = b.el;
    $('.b-status').textContent = 'Writing it…';
    try {
      const scratch = fromScratch(b);
      await streamInto(b.el, { mode: 'build', description: b.description, name: scratch ? null : b.item.name, html: scratch ? null : b.item.html });
      b.tailored = true;
      version++;
      $('.b-status').textContent = 'Built';
      tell(m, `Built ${b.description}. Say what to change, or click part of it first.`);
      persist();
    } catch (error) {
      $('.b-status').textContent = '';
      if (error.code === 'no_key') {
        if (b.item.id === 'generated') {
          removeBuilt(b);
          const i = actions.findIndex((a) => a.built === b);
          if (i >= 0) actions.splice(i, 1);
          tell(m, 'Nothing in the library matched, and writing one from scratch needs an API key — add one in settings (gear).', 'bad');
          if (openPanel !== 'settings') togglePanel('settings');
        } else {
          tell(m, `Built from the library (${b.item.name}). Add an API key in settings and I'll tailor it to what you said.`);
          if (!warnedNoKey) toast('Built from the library as-is. Add an API key in settings and Lively will tailor components to your description.', 5000);
        }
        warnedNoKey = true;
      } else {
        tell(m, b.item.id === 'generated' ? error.message : `Kept the library version — ${error.message}`, 'bad');
        if (b.item.id === 'generated') removeBuilt(b);
      }
    } finally {
      shimmerEl = null;
    }
  }

  // Change something Lively built, in words: the model rewrites that component and it rebuilds in place
  async function rewrite(comp, target, instruction, m) {
    const b = built.find((x) => x.el === comp);
    const before = contentOf(comp);
    const marked = target !== comp && comp.contains(target) ? target : null;
    marked?.setAttribute('data-lv-selected', '');
    const html = contentOf(comp);
    marked?.removeAttribute('data-lv-selected');
    shimmerEl = comp;
    tell(m, `Changing ${selName(target)}…`, 'busy');
    try {
      await streamInto(comp, { mode: 'edit', instruction, html });
      actions.push({ rewrite: { el: comp, html: before } });
      version++;
      const again = comp.querySelector('[data-lv-selected]');
      for (const n of comp.querySelectorAll('[data-lv-selected]')) n.removeAttribute('data-lv-selected');
      select(again || comp, true);
      if (b) { b.tailored = true; (b.edits ||= []).push(instruction); }
      log.push({ at: new Date().toISOString(), said: instruction, rewrote: comp.getAttribute('data-lv-component') });
      tell(m, `Done — ${selName(again || comp)}`);
      persist();
    } catch (error) {
      tell(m, error.code === 'no_key' ? 'Changes like that need an API key — add one in settings (gear). Styling phrases from the library still work.' : error.message, 'bad');
      if (error.code === 'no_key' && openPanel !== 'settings') togglePanel('settings');
    } finally {
      shimmerEl = null;
    }
  }

  function renderAlts() {
    const box = $('.b-alts');
    box.innerHTML = '';
    if (!preview) return;
    for (const r of preview.results) {
      const b = document.createElement('button');
      b.className = `pill${r.id === preview.item.id ? ' primary' : ''}`;
      b.innerHTML = `<b></b> <span class="lib"></span>`;
      b.querySelector('b').textContent = r.name.length > 42 ? `${r.name.slice(0, 40)}…` : r.name;
      b.querySelector('.lib').textContent = `· ${r.lib}`;
      b.title = `${r.category} — ${r.lib} (${r.license})`;
      b.onclick = () => showPreview(r, preview.results, preview.description);
      box.appendChild(b);
    }
  }

  function setBuilder(mode, focus = true) {
    builderMode = mode;
    const el = $('.builder');
    el.classList.toggle('on', !!mode);
    el.classList.toggle('center', mode === 'center');
    $('.open-builder').classList.toggle('on', !!mode);
    if (mode && openPanel) togglePanel(openPanel);
    if (mode && focus && !S) setTimeout(() => $('.b-text').focus(), 50);
  }

  function closeBuilder() {
    dropPreview();
    setBuilder(isEmptyPage() ? 'center' : null);
  }

  {
    const chips = $('.b-chips .opts');
    for (const s of SUGGESTIONS) {
      const b = document.createElement('button');
      b.className = 'pill';
      b.textContent = s;
      b.onclick = () => { $('.b-text').value = s.toLowerCase(); describeLive(s); $('.b-text').focus(); };
      chips.appendChild(b);
    }
  }

  // ---------------------------------------------------------------------------
  // Sessions: one utterance = one session. Push-to-talk (hold ⌥ or the mic) makes one.
  // Hands-free (tap the mic, or double-tap ⌥) keeps listening and makes one per sentence,
  // acting on each as soon as you pause, so the page builds while you keep talking.
  // Every session acts on the selection (what you last clicked; Esc = the whole screen),
  // unless the words name something else ("the footer").

  let S = null;
  let hovered = null;
  let mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  // The desktop app (Electron) has no working browser speech recognition, so it records
  // audio and has the server transcribe it with OpenAI when an OpenAI key is set.
  const IS_ELECTRON = /Electron\//.test(navigator.userAgent);
  let voiceBroken = IS_ELECTRON || !(window.SpeechRecognition || window.webkitSpeechRecognition);
  let cloudVoice = false;
  const noVoice = () => voiceBroken && !(cloudVoice && window.MediaRecorder && navigator.mediaDevices);
  // Bumped on every change to the page, so a session that started earlier rebuilds its preview on top
  let version = 0;

  function componentize(el) {
    let n = el;
    while (n && n !== document.body && n !== document.documentElement) {
      if (isBoxy(n)) return n;
      n = n.parentElement;
    }
    return root();
  }

  function chainFrom(el) {
    const chain = [];
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) chain.push(n);
    return chain;
  }

  function start(mode, opts = {}) {
    if (S) return;
    if (mode === 'voice' && noVoice()) mode = 'type';
    closeBubble();
    const target = selection();
    // What's said is read the same everywhere: edits apply to the selection, descriptions build
    S = { mode, target, named: null, chain: chainFrom(target), chainIdx: 0, base: clone(history[histIdx]), at: version, key: '', cmds: [], text: '', regions: regions(), working: null, build: false, handsFree: !!opts.handsFree, you: null };
    if (builderMode === 'center') setBuilder(null, false);
    ui.hud.classList.add('live');
    setChips([]);
    if (mode === 'type') {
      ui.line.hidden = true;
      ui.typed.hidden = false;
      ui.typed.value = '';
      ui.typed.focus();
    } else {
      ui.line.textContent = `Listening… about ${selName()}`;
      if (!opts.handsFree) listen();
    }
  }

  // ---------------------------------------------------------------------------
  // Speech to text

  const HALLUCINATION = /^\s*(you|thank you\.?|thanks\.?|thanks for watching!?|bye\.?|\.+|okay\.?)\s*$/i;
  async function transcribeBlob(blob) {
    const res = await fetch(`${ENDPOINT}/transcribe`, { method: 'POST', headers: { 'content-type': blob.type || 'audio/webm' }, body: blob });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || 'Transcription failed'), { code: data.code });
    const text = (data.text || '').trim();
    return HALLUCINATION.test(text) ? '' : text;
  }

  // Push-to-talk in the desktop app: record while the key is held, transcribing what's been said
  // so far about once a second so the page moves while you talk; the final pass runs on release.
  function listenCloud() {
    const s = S;
    const rec = { cloud: true, stop() { this.stopped = true; clearInterval(this.tick); if (this.recorder && this.recorder.state !== 'inactive') this.recorder.stop(); else if (s.recDone) s.recDone(); } };
    s.rec = rec;
    const fail = (msg) => {
      if (S !== s) return;
      s.rec = null;
      toast(msg, 4000);
      s.mode = 'type';
      ui.line.hidden = true;
      ui.typed.hidden = false;
      ui.typed.focus();
    };
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then((stream) => {
      const chunks = [];
      const recorder = new MediaRecorder(stream);
      rec.recorder = recorder;
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      let busy = false;
      rec.tick = setInterval(() => {
        if (busy || !chunks.length || rec.stopped) return;
        busy = true;
        transcribeBlob(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }))
          .then((text) => { if (S === s && !rec.stopped && text) onText(text); })
          .catch(() => {})
          .finally(() => { busy = false; });
      }, 1100);
      recorder.onstop = async () => {
        clearInterval(rec.tick);
        for (const t of stream.getTracks()) t.stop();
        if (!chunks.length) { if (s.recDone) s.recDone(); return; }
        ui.line.textContent = 'Transcribing…';
        try {
          const text = await transcribeBlob(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
          if (S === s) onText(text);
        } catch (error) {
          toast(error.message, 4000);
          if (error.code === 'no_key' && openPanel !== 'settings') togglePanel('settings');
        }
        if (s.recDone) s.recDone();
      };
      recorder.start(250);
      if (rec.stopped) recorder.stop();
    }).catch(() => fail('Microphone blocked — type your change instead'));
  }

  function listen() {
    if (voiceBroken && cloudVoice) return listenCloud();
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Rec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = navigator.language || 'en-US';
    rec.onresult = (e) => {
      let t = '';
      for (const r of e.results) t += r[0].transcript;
      if (S && S.rec === rec) onText(t);
    };
    rec.onerror = (e) => {
      if (/not-allowed|service-not-allowed|network|audio-capture/.test(e.error)) {
        voiceBroken = true;
        if (S && S.rec === rec) {
          S.rec = null;
          toast(e.error === 'not-allowed' ? 'Microphone blocked — type your change instead' : 'Voice isn\'t available in this browser — type your change instead', 4000);
          S.mode = 'type';
          ui.line.hidden = true;
          ui.typed.hidden = false;
          ui.typed.focus();
        }
      }
    };
    rec.onend = () => { if (S && S.recDone) S.recDone(); };
    S.rec = rec;
    try { rec.start(); } catch { voiceBroken = true; }
  }

  // ---------------------------------------------------------------------------
  // Hands-free: talk like you would to a chat assistant. Each pause ends a sentence, which is
  // acted on straight away while the mic keeps listening for the next one.

  let talk = null;
  let talkHelped = false;

  function toggleTalk() {
    if (talk) stopTalk();
    else startTalk();
  }

  function startTalk() {
    if (talk) return;
    if (noVoice()) {
      toast(IS_ELECTRON ? 'Add an OpenAI key in settings to talk — or press / to type' : 'Voice isn\'t supported in this browser — press / to type', 4500);
      if (IS_ELECTRON && openPanel !== 'settings') togglePanel('settings');
      return;
    }
    if (S) cancel();
    talk = { stop() {} };
    convoHidden = false;
    ui.hud.classList.add('hands');
    ui.convo.classList.add('on', 'listening');
    ui.line.textContent = `Listening — just talk. Talking about ${selName()}.`;
    if (!talkHelped) {
      talkHelped = true;
      say('lv', 'I\'m listening. Describe what to build or change and I\'ll do it as you go. Click anything to talk about it, Esc for the whole screen. Tap the mic to stop.');
    }
    if (voiceBroken) talkCloud(talk);
    else talkBrowser(talk);
  }

  function stopTalk() {
    const t = talk;
    if (!t) return;
    talk = null;
    try { t.stop(); } catch {}
    ui.hud.classList.remove('hands', 'heard');
    ui.convo.classList.remove('listening');
    if (S && S.handsFree) {
      if (S.text.trim()) finish(S);
      else cancel();
    }
    reset();
    backToStart();
  }

  function heard(text) {
    if (!text) return;
    if (!S) start('voice', { handsFree: true });
    if (!S || !S.handsFree) return;
    onText(text);
  }

  function sentenceDone() {
    if (S && S.handsFree) finish(S);
  }

  // Chrome: one continuous recogniser; a result marked final means you paused
  function talkBrowser(t) {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let rec = null;
    let from = 0;
    const boot = () => {
      if (talk !== t) return;
      rec = new Rec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = navigator.language || 'en-US';
      from = 0;
      rec.onresult = (e) => {
        if (talk !== t) return;
        let text = '';
        let final = true;
        for (let i = from; i < e.results.length; i++) {
          text += e.results[i][0].transcript;
          if (!e.results[i].isFinal) final = false;
        }
        ui.hud.classList.toggle('heard', !final);
        heard(text.trim());
        if (final) { from = e.results.length; sentenceDone(); }
      };
      rec.onerror = (e) => {
        if (/not-allowed|service-not-allowed|audio-capture/.test(e.error)) {
          voiceBroken = true;
          toast(e.error === 'not-allowed' ? 'Microphone blocked — allow it in the browser to talk' : 'Voice isn\'t available here — press / to type', 4000);
          stopTalk();
        }
      };
      // Chrome stops after a while on its own: keep going until the mic is turned off
      rec.onend = () => { if (talk === t) { sentenceDone(); setTimeout(boot, 150); } };
      try { rec.start(); } catch { setTimeout(boot, 400); }
    };
    t.stop = () => { try { rec && rec.stop(); } catch {} };
    boot();
  }

  // Desktop app: record continuously, find sentences by loudness, transcribe each with OpenAI
  // (and the part said so far, about once a second, so the page follows along while you talk)
  async function talkCloud(t) {
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch {
      toast('Microphone blocked — allow Lively to use the microphone in System Settings › Privacy', 5000);
      stopTalk();
      return;
    }
    if (talk !== t) { for (const tr of stream.getTracks()) tr.stop(); return; }
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    let floor = 0.004;
    let speaking = false;
    let voiced = 0;
    let quiet = 0;
    let recorder = null;
    let chunks = [];
    let startedAt = 0;
    let lastInterim = 0;
    let busy = false;
    let finals = Promise.resolve();
    let seq = 0;
    let pending = 0; // sentences still being transcribed: the next one waits its turn
    const fresh = () => {
      chunks = [];
      const mine = chunks;
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => { if (e.data.size) mine.push(e.data); };
      recorder.start(250);
      startedAt = performance.now();
    };
    fresh();
    const STEP = 50;
    const tick = setInterval(() => {
      if (talk !== t) return;
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += v * v;
      const rms = Math.sqrt(sum / buf.length);
      if (!speaking) floor = floor * 0.97 + Math.min(rms, 0.03) * 0.03;
      const loud = rms > Math.max(0.01, floor * 2.6);
      if (loud) {
        voiced += STEP;
        quiet = 0;
        if (!speaking && voiced >= 150) { speaking = true; ui.hud.classList.add('heard'); }
      } else {
        quiet += STEP;
        if (!speaking) voiced = Math.max(0, voiced - STEP / 2);
      }
      const now = performance.now();
      if (speaking && quiet >= 750) {
        // A pause: this sentence is done. Transcribe it properly, in order, and act on it.
        speaking = false;
        voiced = 0;
        ui.hud.classList.remove('heard');
        const r = recorder;
        const mine = chunks;
        const type = r.mimeType || 'audio/webm';
        const my = ++seq;
        const stopped = new Promise((res) => { r.onstop = res; });
        pending++;
        r.stop();
        fresh();
        finals = finals.then(async () => {
          await stopped;
          if (talk !== t) return;
          ui.line.textContent = 'Got it…';
          try {
            const text = await transcribeBlob(new Blob(mine, { type }));
            if (talk !== t) return;
            if (text) heard(text);
          } catch (error) {
            toast(error.message, 4000);
            if (error.code === 'no_key') { stopTalk(); if (openPanel !== 'settings') togglePanel('settings'); return; }
          }
          sentenceDone();
        }).finally(() => { pending--; });
      } else if (!speaking && now - startedAt > 8000) {
        // Long silence: start a fresh recording so silence isn't sent along with the next sentence
        recorder.onstop = null;
        try { recorder.stop(); } catch {}
        fresh();
      } else if (speaking && !busy && !pending && now - lastInterim > 1100 && chunks.length > 1) {
        lastInterim = now;
        busy = true;
        const my = seq;
        transcribeBlob(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }))
          .then((text) => { if (talk === t && my === seq && speaking && !pending) heard(text); })
          .catch(() => {})
          .finally(() => { busy = false; });
      }
    }, STEP);
    t.stop = () => {
      clearInterval(tick);
      try { recorder.onstop = null; recorder.stop(); } catch {}
      for (const tr of stream.getTracks()) tr.stop();
      ctx.close().catch(() => {});
    };
  }

  // ---------------------------------------------------------------------------
  // The conversation: what you said, and what Lively did about it

  let convoHidden = false;
  function say(who, text, cls = '') {
    const m = document.createElement('div');
    m.className = `m ${who} ${cls}`.trim();
    m.textContent = text;
    ui.msgs.append(m);
    while (ui.msgs.children.length > 60) ui.msgs.firstElementChild.remove();
    if (!convoHidden) ui.convo.classList.add('on');
    ui.msgs.scrollTop = ui.msgs.scrollHeight;
    return m;
  }
  function tell(m, text, cls = '') {
    if (!m) return;
    m.className = `m lv ${cls}`.trim();
    m.textContent = text;
    ui.msgs.scrollTop = ui.msgs.scrollHeight;
  }
  function youSaid(s, text, done) {
    if (!s.you) s.you = say('you', text, 'live');
    s.you.textContent = text;
    s.you.classList.toggle('live', !done);
    ui.msgs.scrollTop = ui.msgs.scrollHeight;
  }

  // ---------------------------------------------------------------------------
  // Live preview while talking

  function onText(text) {
    S.text = text;
    if (S.mode === 'voice') ui.line.textContent = text || 'Listening…';
    if (text.trim()) youSaid(S, text, false);

    // Answering an open question by voice
    if (bubbleOpts.length) {
      const said = text.toLowerCase();
      const i = bubbleOpts.findIndex((o) => said.includes(o.label.toLowerCase()) || (o.say && o.say.test(said)));
      if (i >= 0) { S.answered = i; return; }
    }

    if (S.build) {
      $('.b-text').value = text;
      describeLive(text);
      return;
    }
    // Something else changed the page since this session started (an earlier sentence finished): build on that
    if (S.at !== version) { S.base = clone(history[histIdx]); S.at = version; S.key = ''; }
    // "Add a pricing section…" builds a component instead of restyling one
    const wants = text.match(BUILD_RE);
    if (wants && BUILD_NOUNS.test(wants[1]) && !INSERT_RE.test(text)) {
      if (S.key) { S.key = ''; S.cmds = []; setChips([]); render(S.base); }
      S.building = wants[1];
      setChips([{ label: 'Build component' }]);
      describeLive(wants[1]);
      return;
    }
    S.building = null;
    // On an empty page, naming a kind of thing ("a dark hero section") describes what to build
    if (isEmptyPage() && BUILD_NOUNS.test(text) && text.trim().length > 6) {
      if (S.key) { S.key = ''; S.cmds = []; render(S.base); }
      S.building = text.trim().replace(/^\s*(?:(?:can you|could you|please|let's|lets|now|okay|ok|so|um|uh)\s+)*(?:add|insert|build|create|make|put in|give me|i want|i need|we need|drop in|show me)\s+/i, '');
      setChips([{ label: 'Build' }]);
      describeLive(S.building);
      return;
    }

    const { cmds, named } = parseFor(text, S.regions);
    S.named = named && !isWhole(named) ? named : named ? root() : null;
    const target = S.named || selection();
    S.target = target;
    // On an empty page, anything that isn't an edit describes what to build
    if (!cmds.length && isEmptyPage() && text.trim().length > 6) {
      S.building = text.trim();
      setChips([{ label: 'Build' }]);
      describeLive(text.trim());
      return;
    }
    const key = JSON.stringify(cmds) + idOf(target);
    if (key === S.key) return;
    S.key = key;
    S.cmds = cmds;
    setChips(cmds);
    S.working = build(S.base, cmds, target, S.regions);
    render(S.working);
  }

  async function end() {
    if (!S) return;
    const s = S;
    if (s.rec) {
      await new Promise((resolve) => {
        s.recDone = resolve;
        setTimeout(resolve, s.rec.cloud ? 20000 : 900);
        try { s.rec.stop(); } catch { resolve(); }
      });
    }
    if (S === s) finish(s);
  }

  function reset() {
    S = null;
    ui.hud.classList.remove('live');
    ui.typed.hidden = true;
    ui.line.hidden = false;
    if (talk) ui.line.textContent = `Listening — talking about ${selName()}`;
    else ui.line.innerHTML = idleLine;
  }

  function cancel() {
    if (!S) return;
    const s = S;
    render(history[histIdx]);
    if (s.you) s.you.remove();
    reset();
    backToStart();
  }

  // An empty page with nothing on the way: show "What are we building?" again
  function backToStart() {
    setTimeout(() => { if (!S && !talk && !preview && !builderMode && isEmptyPage()) setBuilder('center', false); }, 300);
  }

  // ---------------------------------------------------------------------------
  // Acting on what was said. Sentences queue up and run in order, so "build a pricing table"
  // then "make it blue" turns the new table blue, even though the table took a moment to write.

  let work = Promise.resolve();
  const queue = (job) => (work = work.then(job).catch((error) => console.error('[lively]', error)));
  const CANCEL_RE = /^\s*(never ?mind|cancel( that)?|forget (it|that)|scratch that|stop)[.!]?\s*$/i;

  function finish(s) {
    const text = s.text.trim();
    reset();
    if (s.answered != null) { if (s.you) s.you.classList.remove('live'); return pickOption(s.answered); }
    if (!text) { render(history[histIdx]); if (s.you) s.you.remove(); backToStart(); return; }
    youSaid(s, text, true);
    if (CANCEL_RE.test(text)) { render(history[histIdx]); say('lv', 'Okay, ignored that.'); return; }
    const m = say('lv', 'On it…', 'busy');
    queue(() => act(s, text, m));
  }

  async function act(s, text, m) {
    const { cmds, regions: regionList } = s;
    if (s.build) { $('.b-text').value = text; return keepPreview(m, text); }
    if (s.building) { $('.b-text').value = s.building; return keepPreview(m, s.building); }
    // "this" is whatever is selected now, after earlier sentences finished (a new component, say)
    const target = s.named && s.named.isConnected ? s.named : selection();
    if (s.named && s.named !== root()) select(s.named, true);
    if (cmds.some((c) => c.meta === 'replay')) replay();
    if (cmds.length && cmds.every((c) => c.meta === 'replay')) return tell(m, 'Replayed the animations.');

    if (cmds.some((c) => c.ops?.some((o) => o.op === 'lib'))) {
      const { rest } = takeLibs(cmds);
      if (!rest.length) { log.push({ at: new Date().toISOString(), said: text }); return tell(m, 'Loaded it.'); }
      cmds.splice(0, cmds.length, ...rest);
    }
    if (cmds.length) {
      const base = clone(history[histIdx]);
      commit(build(base, cmds, target, regionList), text);
      if (openPanel === 'library') renderLibrary();
      const labels = [...new Set(cmds.map((c) => c.label))].join(', ');
      tell(m, `${labels} — ${selName(target)}`);
      maybeClarify(base, cmds, target, regionList);
      return;
    }
    // Nothing the library knows. Inside something Lively built: rewrite that component.
    const comp = target.closest?.('[data-lv-component]');
    if (comp && !comp.hasAttribute('data-lv-preview')) return rewrite(comp, target, text, m);
    // An empty page, or asking for a new thing: build it
    const wants = text.match(BUILD_RE);
    if (isEmptyPage() || (wants && BUILD_NOUNS.test(wants[1]))) return keepPreview(m, wants ? wants[1] : text);
    return llm(text, target, regionList, m);
  }

  // "Make the page bigger" — bigger how? Apply the default, then offer alternatives.
  function maybeClarify(base, cmds, target, regionList) {
    const pageWide = target === root();
    const scaleAll = cmds.some((c) => c.ops?.some((o) => o.op === 'scale' && o.mode === 'all'));
    if (!pageWide || !scaleAll) return;
    const remode = (mode) => cmds.map((c) => ({ ...c, ops: c.ops?.map((o) => (o.op === 'scale' && o.mode === 'all' ? { ...o, mode } : o)) }));
    const redo = (mode) => () => {
      history[histIdx] = build(base, remode(mode), target, regionList);
      version++;
      render(history[histIdx]);
      persist();
    };
    const verb = cmds.some((c) => c.ops?.some((o) => o.op === 'scale' && o.factor < 1)) ? 'Smaller' : 'Bigger';
    ask(`${verb} how?`, [
      { label: 'Everything', current: true, pick: () => {}, say: /\b(everything|all of it|looks right|keep)\b/ },
      { label: 'Just text', pick: redo('text'), say: /\b(text|font)\b/ },
      { label: 'Just spacing', pick: redo('spacing'), say: /\b(spacing|space|padding)\b/ },
    ], null);
    setTimeout(() => { if (bubbleOpts[0]?.label === 'Everything') closeBubble(); }, 8000);
  }

  // ---------------------------------------------------------------------------
  // LLM fallback: same operations, just a smarter parser.

  function describe(el) {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const styles = {};
    for (const p of ['display', 'background-color', 'background-image', 'color', 'font-size', 'font-weight', 'font-family', 'padding', 'border-radius', 'border', 'box-shadow', 'backdrop-filter', 'filter', 'max-width', 'grid-template-columns', 'flex-direction', 'animation-name']) styles[p] = cs.getPropertyValue(p);
    const effects = [...new Set([el, ...el.querySelectorAll('[data-lv-fx]')].flatMap((n) => (n.getAttribute('data-lv-fx') || '').split(' ')).filter((t) => FX[t]))].map((t) => `${t} (${FX[t].label})`);
    return { name: isWhole(el) ? 'the whole screen' : nameOf(el).say, effects, tag: el.tagName.toLowerCase(), classes: [...el.classList].join(' '), text: (el.innerText || '').trim().slice(0, 140), children: el.children.length, hover: el.getAttribute('data-lv-hover') || null, styles };
  }

  async function llm(text, target, regionList, m) {
    shimmerEl = target || root();
    tell(m, `Thinking about ${selName(target)}…`, 'busy');
    const toOps = (ops) => [{ label: text, ops: ops || [] }];
    try {
      const res = await fetch(`${ENDPOINT}/intent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          transcript: text,
          target: describe(target),
          regions: [...new Set(regionList.map((r) => r.name))],
          catalog: { presets: Object.keys(PRESETS).filter((p) => p !== 'hide'), animations: Object.keys(ANIMS), hovers: Object.keys(HOVERS), elements: Object.keys(KINDS), effects: Object.values(FX).map((d) => `${d.name} (${d.label}; vibe: ${(d.vibe || []).join('/')})`) },
        }),
      });
      const data = await res.json();
      shimmerEl = null;
      if (!res.ok) {
        tell(m, data.error || 'Couldn\'t reach the Lively server', 'bad');
        toast(data.error || 'Couldn\'t reach the Lively server', 5000);
        if (data.code === 'no_key' && openPanel !== 'settings') togglePanel('settings');
        return;
      }
      if (data.clarify && data.clarify.options?.length) {
        tell(m, data.clarify.question);
        return ask(data.clarify.question, data.clarify.options.map((o) => ({
          label: o.label,
          pick: () => { commit(build(clone(history[histIdx]), toOps(o.ops), target || root(), regionList), `${text} → ${o.label}`); say('lv', `${o.label} — ${selName(target)}`); },
        })), target);
      }
      if (data.ops?.length) {
        commit(build(clone(history[histIdx]), toOps(data.ops), target || root(), regionList), text);
        tell(m, `${data.note ? `${data.note} ` : ''}Done — ${selName(target)}`);
        return;
      }
      // Needs a whole component: build one instead
      if (data.note && /component|builder|section|multi-part/i.test(data.note)) return keepPreview(m, text);
      tell(m, data.note || 'Not sure what to change — click the thing you mean and say it another way.', data.note ? '' : 'bad');
    } catch {
      shimmerEl = null;
      tell(m, 'Couldn\'t reach the Lively server for that one — library phrases still work.', 'bad');
    }
  }

  // ---------------------------------------------------------------------------
  // Input wiring

  addEventListener('mousemove', (e) => {
    mouse = { x: e.clientX, y: e.clientY };
    if (e.target === host) { hovered = null; return; }
    hovered = e.target;
  }, { passive: true });

  // Focus inside the shadow root shows up as the host, so look through it
  function deepActive() {
    let a = document.activeElement;
    while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement;
    return a;
  }
  const editable = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

  // ⌥: hold to talk; tap it twice to talk hands-free (tap twice again to stop)
  let altDownAt = 0;
  let altTapAt = 0;
  addEventListener('keydown', (e) => {
    const active = deepActive();
    const typing = editable(active);
    if (e.key === 'Alt' && !e.repeat && !typing) {
      e.preventDefault();
      const now = performance.now();
      if (altTapAt && now - altTapAt < 400) {
        altTapAt = 0;
        if (S && !S.handsFree) cancel();
        toggleTalk();
        return;
      }
      altDownAt = now;
      if (!S && !talk) start('voice');
      return;
    }
    if (e.key === '/' && !S && !typing) {
      e.preventDefault();
      if (builderMode) $('.b-text').focus();
      else start('type');
      return;
    }
    if (S && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && S.chain && !typing) {
      e.preventDefault();
      S.chainIdx = Math.max(0, Math.min(S.chain.length - 1, S.chainIdx + (e.key === 'ArrowUp' ? 1 : -1)));
      select(S.chain[S.chainIdx], true);
    }
    // Escape: talk about the whole screen
    if (e.key === 'Escape') {
      if (active === ui.typed && S) { cancel(); return; }
      if (picking) { picking = false; return; }
      if (bubbleOpts.length) { closeBubble(); return; }
      if (!isWhole(selection())) { select(root()); toast('Talking about the whole screen', 1600); return; }
      if (openPanel) togglePanel(openPanel);
      else if (builderMode === 'docked') closeBuilder();
    }
    if (!S && (e.metaKey || e.ctrlKey) && e.altKey && e.code === 'KeyZ') { e.preventDefault(); undo(); }
  }, true);

  addEventListener('keyup', (e) => {
    if (e.key !== 'Alt') return;
    const held = performance.now() - altDownAt;
    altTapAt = held < 260 ? performance.now() : 0;
    if (S && S.mode === 'voice' && !S.handsFree) {
      // A quick tap isn't speech: drop it quietly (it may be the first half of a double tap)
      if (held < 260 && !S.text) cancel();
      else end();
    }
  }, true);
  addEventListener('blur', () => { if (S && S.mode === 'voice' && !S.handsFree) end(); });

  // Clicking selects. The selection stays until something else is clicked (Esc = whole screen).
  // Hold ⌘ (Ctrl) to click through and use the page itself.
  addEventListener('click', (e) => {
    if (e.target === host || e.target.closest?.('[data-lively-ui]')) return;
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    e.stopPropagation();
    picking = false;
    select(componentize(e.target));
  }, true);
  // Double-click selects what holds the selection
  addEventListener('dblclick', (e) => {
    if (e.target === host || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const sel = selection();
    if (!isWhole(sel)) select(componentize(sel.parentElement || sel));
  }, true);
  // Links and submit buttons would act on mousedown-then-click; the click handler above stops them

  ui.typed.addEventListener('input', () => S && onText(ui.typed.value));
  ui.typed.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); end(); }
    if (e.key === 'Escape') { e.preventDefault(); cancel(); }
  });
  ui.typed.addEventListener('blur', () => setTimeout(() => { if (S && S.mode === 'type' && !ui.typed.value.trim()) cancel(); }, 150));

  // The mic: hold to talk, tap to go hands-free (tap again to stop)
  let micDownAt = 0;
  let micWasTalking = false;
  ui.mic.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    micDownAt = performance.now();
    micWasTalking = !!talk;
    if (talk || S) return;
    // No way to listen yet (the app without an OpenAI key): say how to turn it on
    if (noVoice()) return startTalk();
    start('voice');
  });
  ui.mic.addEventListener('pointerup', () => {
    const held = performance.now() - micDownAt;
    if (micWasTalking) return stopTalk();
    if (S && S.mode === 'voice' && !S.handsFree) {
      if (held < 260 && !S.text) { cancel(); startTalk(); } else end();
    }
  });
  ui.sel.addEventListener('click', () => togglePanel('library'));
  $('.convo-close').addEventListener('click', () => { convoHidden = true; ui.convo.classList.remove('on'); });
  $('.undo').addEventListener('click', undo);
  $('.open-library').addEventListener('click', () => togglePanel('library'));
  $('.open-settings').addEventListener('click', () => togglePanel('settings'));
  for (const b of shadow.querySelectorAll('.close')) b.addEventListener('click', () => togglePanel(openPanel));
  $('.search').addEventListener('input', renderLibrary);
  $('.here').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const el = selection();
    if (b.dataset.say) { if (!apply(b.dataset.say, el)) toast('Nothing to change there'); renderLibrary(); }
    else if (b.dataset.unfx) { commit(build(history[histIdx], [{ label: `Remove ${FX[b.dataset.unfx].label}`, ops: [{ op: 'unfx', name: b.dataset.unfx }] }], el, regions()), `remove ${b.dataset.unfx}`); renderHere(); }
    else if (b.dataset.part) select([...el.children].filter(isBoxy)[+b.dataset.part]);
    else if (b.dataset.up) select(componentize(el.parentElement || el));
    else if (b.dataset.whole) select(root());
  });
  try { if (localStorage.getItem('lively:library') !== '0' && !isEmptyPage()) togglePanel('library', false); } catch {}
  $('.copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(forClaude());
      toast('Copied — paste it to Claude to write it into your code');
    } catch {
      toast('Couldn\'t copy — changes are also saved to .lively/session.json');
    }
  });
  $('.save').addEventListener('click', async () => {
    const key = $('.key').value.trim();
    if (!key) return toast('Paste your API key first');
    $('.save').disabled = true;
    $('.status').className = 'status';
    const openai = $('.provider').value === 'openai';
    $('.status').textContent = `Checking the key with ${openai ? 'OpenAI' : 'Anthropic'}…`;
    const ok = await loadSettings({ provider: $('.provider').value, apiKey: key, model: $('.model').value });
    $('.save').disabled = false;
    if (ok) { $('.key').value = ''; toast(`Key saved — ${openai ? 'OpenAI' : 'Claude'} will handle new phrases`); }
  });
  $('.remove').addEventListener('click', () => loadSettings({ removeKey: true }));
  $('.open-builder').addEventListener('click', () => (builderMode ? closeBuilder() : setBuilder('docked')));
  $('.b-go').addEventListener('click', () => keepPreview());
  $('.b-talk').addEventListener('click', () => { setBuilder(null); startTalk(); });
  $('.b-text').addEventListener('input', () => describeLive($('.b-text').value));
  $('.b-text').addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); keepPreview(); }
    if (e.key === 'Escape') closeBuilder();
  });
  $('.model').addEventListener('change', () => loadSettings({ model: $('.model').value }));
  $('.provider').addEventListener('change', () => loadSettings({ provider: $('.provider').value }));

  (document.body ? Promise.resolve() : new Promise((r) => addEventListener('DOMContentLoaded', r))).then(() => {
    document.head.appendChild(pageStyle);
    document.body.appendChild(host);
    loadComponents();
    renderSel();
    if (isEmptyPage()) { setBuilder('center'); ensureTailwind(); }
    // Voice needs to know whether the server can transcribe (the desktop app), on every page
    loadSettings().then(() => { if (noVoice() && !isEmptyPage()) toast(IS_ELECTRON ? 'Add an OpenAI key in settings to talk — or press / to type changes' : 'Voice isn\'t supported here — press / to type changes', 4000); });
  });

  // ---------------------------------------------------------------------------
  // Public API

  window.Lively = {
    /** Add an animated effect component; see library/CONTRACT.md */
    component,
    _fx: FX,
    /** Effect components loaded so far */
    effects: () => Object.values(FX).map(({ name, label, category, vibe, example }) => ({ name, label, category, vibe, example })),
    /** Add a phrase: Lively.register({ label: 'Cozy', match: /\bcozy\b/, ops: [{ op: 'scale', mode: 'spacing', factor: 1.2 }] }) */
    register({ label, match, ops, cat = 'Custom', example }) {
      LIBRARY.unshift({ cat, label: label || String(match), ex: example, re: match, ops: typeof ops === 'function' ? ops : () => ops });
    },
    /** Run a phrase through the same path as typing it */
    say(text) { start('type'); ui.typed.value = text; onText(text); end(); },
    apply,
    /** Describe a component; the best catalog match is built (and kept unless keep=false) */
    async build(text, keep = true) {
      $('.b-text').value = text;
      const results = await search(text);
      if (!results.length) return null;
      await showPreview(results[0], results, text);
      if (keep) await keepPreview();
      return results[0].id;
    },
    components,
    undo,
    replay,
    changes,
    forClaude,
    useLibrary,
    libraries: () => Object.values(LIBS).map(({ id, name, license }) => ({ id, name, license, loaded: loadedLibs.includes(id) })),
    library: () => LIBRARY.filter((r) => r.ex).map(({ cat, label, ex }) => ({ cat, label, example: ex })),
  };
})();
