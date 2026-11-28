// Corner brackets: four short L-shaped brackets sit in the element's corners and grow along both edges into a full frame on hover.
// Technique: one decorative layer whose background is eight linear-gradient bars (two per corner); a registered --lv-cb-grow
// (0 -> 1) transitions on hover and drives their length from the bracket size to 50% of the edge.
// Look from library/scout/effects-scout-v2-2026-11-03.json (corner-brackets); code is original.
Lively.component({
  name: 'corner-brackets',
  label: 'Corner brackets',
  category: 'border',
  vibe: ['techy', 'minimal', 'bold'],
  example: 'add corner brackets to the card',
  match: /\b(corner brackets?|bracket(?:ed)? corners?|viewfinder(?: corners?| frame)?|frame corners?|(?:only )?show (?:the )?border corners?)\b/,
  target: 'self',
  vars: {
    '--lv-cb-size': ['<length>', '18px'],
    '--lv-cb-thick': ['<length>', '2px'],
    '--lv-cb-inset': ['<length>', '6px'],
    '--lv-cb-grow': ['<number>', '0', 'internal'],
  },
  css: `
    [data-lv-fx~="corner-brackets"] > [data-lv-fx-layer="corner-brackets"] {
      --c: var(--lv-fx-color); --t: var(--lv-cb-thick);
      --l: calc(var(--lv-cb-size) * var(--lv-fx-strength) * var(--lv-fx-in) + (50.5% - var(--lv-cb-size) * var(--lv-fx-strength) * var(--lv-fx-in)) * var(--lv-cb-grow));
      position: absolute; inset: var(--lv-cb-inset); pointer-events: none; z-index: 1;
      opacity: min(1, var(--lv-fx-in));
      background:
        linear-gradient(var(--c), var(--c)) 0 0 / var(--l) var(--t),
        linear-gradient(var(--c), var(--c)) 0 0 / var(--t) var(--l),
        linear-gradient(var(--c), var(--c)) 100% 0 / var(--l) var(--t),
        linear-gradient(var(--c), var(--c)) 100% 0 / var(--t) var(--l),
        linear-gradient(var(--c), var(--c)) 0 100% / var(--l) var(--t),
        linear-gradient(var(--c), var(--c)) 0 100% / var(--t) var(--l),
        linear-gradient(var(--c), var(--c)) 100% 100% / var(--l) var(--t),
        linear-gradient(var(--c), var(--c)) 100% 100% / var(--t) var(--l);
      background-repeat: no-repeat;
      transition: --lv-cb-grow calc(.3s * var(--lv-fx-speed)) ease;
    }
    [data-lv-fx~="corner-brackets"]:hover > [data-lv-fx-layer="corner-brackets"],
    [data-lv-fx~="corner-brackets"]:focus-visible > [data-lv-fx-layer="corner-brackets"] { --lv-cb-grow: 1; }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="corner-brackets"] > [data-lv-fx-layer="corner-brackets"] { transition: none; }
    }
  `,
  setup(el) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'corner-brackets');
    layer.setAttribute('aria-hidden', 'true');
    el.append(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:340px;padding:36px 28px;border-radius:12px;background:#14141c;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;text-align:center"><div style="font-weight:600;font-size:18px;margin-bottom:6px">Hover the card</div><div style="opacity:.65">The corners stretch until they close into a frame.</div></div>`,
  source: 'CodeHim / Temani Afif corner-border pattern (idea only) — library/scout/effects-scout-v2-2026-11-03.json#corner-brackets',
  credits: [],
});
