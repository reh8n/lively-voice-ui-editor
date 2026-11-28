// Line shadow text: the heading casts an offset shadow made of fine diagonal stripes that slowly scroll.
// Technique after Magic UI LineShadowText (MIT); written from scratch, nothing copied.
// The shadow is an aria-hidden copy of the glyphs in a layer span behind the real text, clipped
// to the glyphs (background-clip:text) and filled with a stripe tile whose position drifts.
Lively.component({
  name: 'line-shadow-text',
  label: 'Line shadow text',
  category: 'text',
  vibe: ['retro', 'bold'],
  example: 'give the heading a moving stripe shadow',
  match: /\b(line[- ]shadow|(?:striped|hatched|hatching|lined) (?:text )?shadow|(?:moving|animated|retro|drifting) (?:stripe|stripes|line|lines|hatch\w*) (?:text )?shadow|stripe[sd]? shadow|shadow (?:made )?(?:of|from|with) (?:stripes|lines))\b/,
  target: 'self',
  vars: {
    '--lv-lineshadow-offset': ['<number>', '0.05'],  // shadow offset, in em
    '--lv-lineshadow-size': ['<number>', '0.07'],    // stripe tile size, in em
    '--lv-lineshadow-thickness': ['<percentage>', '16%'],
  },
  css: `
    [data-lv-fx~="line-shadow-text"] > [data-lv-fx-layer="line-shadow-text"] {
      position: absolute; inset: 0; z-index: -1; box-sizing: border-box; padding: inherit; margin: 0;
      pointer-events: none; user-select: none; text-shadow: none;
      color: transparent; -webkit-text-fill-color: transparent;
      --lv-lineshadow-c: color-mix(in srgb, var(--lv-fx-color) calc(100% * var(--lv-fx-in) * min(1, var(--lv-fx-strength))), transparent);
      background-image: linear-gradient(45deg, transparent calc(50% - var(--lv-lineshadow-thickness) * var(--lv-fx-strength)), var(--lv-lineshadow-c) calc(50% - var(--lv-lineshadow-thickness) * var(--lv-fx-strength)), var(--lv-lineshadow-c) calc(50% + var(--lv-lineshadow-thickness) * var(--lv-fx-strength)), transparent calc(50% + var(--lv-lineshadow-thickness) * var(--lv-fx-strength)));
      background-size: calc(1em * var(--lv-lineshadow-size)) calc(1em * var(--lv-lineshadow-size));
      -webkit-background-clip: text; background-clip: text;
      transform: translate(calc(1em * var(--lv-lineshadow-offset) * var(--lv-fx-in)), calc(1em * var(--lv-lineshadow-offset) * var(--lv-fx-in)));
    }
    [data-lv-fx~="line-shadow-text"] > [data-lv-fx-layer="line-shadow-text"] * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; }
    @media (prefers-reduced-motion: no-preference) {
      [data-lv-fx~="line-shadow-text"] > [data-lv-fx-layer="line-shadow-text"]:not([data-reduced]) {
        animation: lv-lineshadow-drift calc(15s * var(--lv-fx-speed)) linear infinite;
      }
    }
    @keyframes lv-lineshadow-drift {
      from { background-position: 0 0; }
      to   { background-position: calc(1em * var(--lv-lineshadow-size) * 40) calc(1em * var(--lv-lineshadow-size) * -40); }
    }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate'; // keeps the z-index:-1 shadow above the heading's own background
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'line-shadow-text');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    for (const n of el.childNodes) {
      if (n.nodeType === 1 && n.hasAttribute('data-lv-fx-layer')) continue;
      const c = n.cloneNode(true);
      if (c.nodeType === 1) for (const e of [c, ...c.querySelectorAll('[id],[data-lively-id]')]) { e.removeAttribute('id'); e.removeAttribute('data-lively-id'); }
      layer.append(c);
    }
    el.append(layer);
    return () => {
      layer.remove();
      el.style.position = prev.position;
      el.style.isolation = prev.isolation;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="padding:56px 32px;border-radius:16px;background:#0e0e16;font-family:system-ui,sans-serif;text-align:center">
    <h2 data-demo-target style="margin:0;font-size:60px;line-height:1.1;letter-spacing:-0.02em;font-weight:900;color:#f4f2ff">Retro Print</h2>
  </div>`,
  source: 'github.com/magicuidesign/magicui line-shadow-text (technique only)',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (line-shadow-text)' }],
});
