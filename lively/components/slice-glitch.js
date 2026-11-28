// Slice glitch: on hover, two tinted copies of the glyphs jitter sideways through horizontal slices (clip-path bands).
// Technique after Inspira UI TextGlitch / Animata glitch-text (both MIT); written from scratch, nothing copied.
// The copies are aria-hidden layer spans (not ::before/::after) so the page's own pseudo-elements stay free
// and screen readers never read the text twice.
Lively.component({
  name: 'slice-glitch',
  label: 'Slice glitch',
  category: 'text',
  vibe: ['techy', 'retro', 'bold'],
  example: 'make it glitch like a corrupted video',
  match: /\b(glitch(?:y|ing|es)?(?! in\b)(?: (?:effect|text|heading|title|headline))?|rgb[- ]split|broken[- ]screen|corrupted[- ](?:video|text)|cyberpunk (?:glitch\w*|heading|title|text))\b/,
  target: 'self',
  vars: {
    '--lv-glitch-shift': ['<number>', '0.06'],   // sideways jump, in em
    '--lv-glitch-a': ['<color>', '#ff2d6f'],
    '--lv-glitch-b': ['<color>', '#27e0ff'],
  },
  css: `
    [data-lv-fx~="slice-glitch"] > [data-lv-fx-layer="slice-glitch"] {
      position: absolute; inset: 0; box-sizing: border-box; padding: inherit; margin: 0;
      pointer-events: none; user-select: none; text-shadow: none; opacity: 0;
      -webkit-text-fill-color: currentColor; clip-path: inset(0 0 100% 0);
      transition: opacity .15s;
    }
    [data-lv-fx~="slice-glitch"] > [data-lv-fx-layer="slice-glitch"] * { color: inherit !important; -webkit-text-fill-color: currentColor !important; text-shadow: none !important; }
    [data-lv-fx~="slice-glitch"] > [data-lv-fx-layer="slice-glitch"][data-k="a"] { color: var(--lv-glitch-a); }
    [data-lv-fx~="slice-glitch"] > [data-lv-fx-layer="slice-glitch"][data-k="b"] { color: var(--lv-glitch-b); }
    @media (prefers-reduced-motion: no-preference) {
      [data-lv-fx~="slice-glitch"]:hover > [data-lv-fx-layer="slice-glitch"]:not([data-reduced]) { opacity: calc(.9 * var(--lv-fx-in)); }
      [data-lv-fx~="slice-glitch"]:hover > [data-lv-fx-layer="slice-glitch"][data-k="a"]:not([data-reduced]) { animation: lv-glitch-a calc(3s * var(--lv-fx-speed)) linear infinite alternate-reverse; }
      [data-lv-fx~="slice-glitch"]:hover > [data-lv-fx-layer="slice-glitch"][data-k="b"]:not([data-reduced]) { animation: lv-glitch-b calc(3.7s * var(--lv-fx-speed)) linear infinite alternate-reverse; }
    }
    @keyframes lv-glitch-a {
      0%   { clip-path: inset(20% 0 50% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * -1 * var(--lv-fx-strength))); }
      14%  { clip-path: inset(10% 0 60% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * .6 * var(--lv-fx-strength))); }
      28%  { clip-path: inset(15% 0 55% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * -.4 * var(--lv-fx-strength))); }
      42%  { clip-path: inset(25% 0 35% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * 1 * var(--lv-fx-strength))); }
      57%  { clip-path: inset(30% 0 40% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * -.8 * var(--lv-fx-strength))); }
      71%  { clip-path: inset(10% 0 70% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * .3 * var(--lv-fx-strength))); }
      85%  { clip-path: inset(40% 0 43% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * -1 * var(--lv-fx-strength))); }
      100% { clip-path: inset(5% 0 75% 0);  transform: translateX(calc(1em * var(--lv-glitch-shift) * .7 * var(--lv-fx-strength))); }
    }
    @keyframes lv-glitch-b {
      0%   { clip-path: inset(60% 0 10% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * 1 * var(--lv-fx-strength))); }
      16%  { clip-path: inset(50% 0 20% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * -.7 * var(--lv-fx-strength))); }
      33%  { clip-path: inset(70% 0 5% 0);  transform: translateX(calc(1em * var(--lv-glitch-shift) * .5 * var(--lv-fx-strength))); }
      50%  { clip-path: inset(45% 0 30% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * -1 * var(--lv-fx-strength))); }
      66%  { clip-path: inset(55% 0 15% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * .9 * var(--lv-fx-strength))); }
      83%  { clip-path: inset(75% 0 8% 0);  transform: translateX(calc(1em * var(--lv-glitch-shift) * -.3 * var(--lv-fx-strength))); }
      100% { clip-path: inset(35% 0 45% 0); transform: translateX(calc(1em * var(--lv-glitch-shift) * .8 * var(--lv-fx-strength))); }
    }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const layers = ['a', 'b'].map((k) => {
      const l = document.createElement('span');
      l.setAttribute('data-lv-fx-layer', 'slice-glitch');
      l.setAttribute('data-k', k);
      l.setAttribute('aria-hidden', 'true');
      if (ctx.reduced) l.setAttribute('data-reduced', '');
      for (const n of el.childNodes) {
        if (n.nodeType === 1 && n.hasAttribute('data-lv-fx-layer')) continue;
        const c = n.cloneNode(true);
        if (c.nodeType === 1) for (const e of [c, ...c.querySelectorAll('[id],[data-lively-id]')]) { e.removeAttribute('id'); e.removeAttribute('data-lively-id'); }
        l.append(c);
      }
      return l;
    });
    el.append(...layers);
    return () => {
      layers.forEach((l) => l.remove());
      el.style.position = prev.position;
      el.style.isolation = prev.isolation;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="padding:56px 32px;border-radius:16px;background:radial-gradient(120% 140% at 50% 0%,#1d1b2e,#0b0b12);font-family:system-ui,sans-serif;text-align:center">
    <h2 data-demo-target style="margin:0;font-size:52px;line-height:1.1;letter-spacing:-0.02em;font-weight:800;color:#f1f0fa">SIGNAL LOST</h2>
    <p style="margin:14px 0 0;font-size:13px;color:#8d8aa8">Hover the heading</p>
  </div>`,
  source: 'github.com/unovue/inspira-ui TextGlitch; github.com/codse/animata glitch-text (technique only)',
  credits: [
    { name: 'Inspira UI', url: 'https://github.com/unovue/inspira-ui', license: 'MIT', use: 'technique reference (text-glitch)' },
    { name: 'Animata', url: 'https://github.com/codse/animata', license: 'MIT', use: 'technique reference (glitch-text)' },
  ],
});
