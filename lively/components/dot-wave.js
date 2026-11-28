// Dot wave: a grid of small dots behind the content pulses in a diagonal wave, in hard steps. 2800ms loop, steps(1)-style.
// Technique: pure CSS on one layer span. The span draws the dim dot grid (opacity .3); its ::before/::after draw the same
// grid at full/mid brightness, masked by a hard-edged diagonal band whose mask-position steps along (14 steps of 200ms).
// Timing follows library/specs/linear.md (component 1); code is original.
Lively.component({
  name: 'dot-wave',
  label: 'Dot wave',
  category: 'background',
  vibe: ['techy', 'minimal', 'retro'],
  example: 'add a dot grid background',
  match: /\b(dot(?:ted)? grid|dot pattern(?: background)?|dot wave|dotted (?:background|pattern)|dots? (?:in|as) the background)\b/,
  target: 'self',
  vars: {
    '--lv-dotwave-size': ['<length>', '2px'],
    '--lv-dotwave-gap': ['<length>', '14px'],
    '--lv-dotwave-tile': ['<length>', '169.7px', 'internal'],
  },
  css: `
    @keyframes lv-dotwave-step {
      from { -webkit-mask-position: 0 0; mask-position: 0 0; }
      to   { -webkit-mask-position: var(--lv-dotwave-tile) 0; mask-position: var(--lv-dotwave-tile) 0; }
    }
    [data-lv-fx~="dot-wave"] > [data-lv-fx-layer="dot-wave"] {
      --lv-dotwave-pitch: calc(var(--lv-dotwave-size) + var(--lv-dotwave-gap));
      --lv-dotwave-band: calc(var(--lv-dotwave-pitch) * 10);
      --lv-dotwave-tile: calc(var(--lv-dotwave-band) * 1.41421356);
      --lv-dotwave-a: calc(var(--lv-fx-in) * min(1, var(--lv-fx-strength)));
      position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none;
      --lv-dotwave-dim: color-mix(in srgb, var(--lv-fx-color) calc(30% * var(--lv-dotwave-a)), transparent);
      --lv-dotwave-lit: color-mix(in srgb, var(--lv-fx-color) calc(100% * var(--lv-dotwave-a)), transparent);
      --lv-dotwave-mid: color-mix(in srgb, var(--lv-fx-color) calc(65% * var(--lv-dotwave-a)), transparent);
      background: radial-gradient(circle at center, var(--lv-dotwave-dim) calc(var(--lv-dotwave-size) / 2),
        transparent calc(var(--lv-dotwave-size) / 2 + 0.5px)) 0 0 / var(--lv-dotwave-pitch) var(--lv-dotwave-pitch);
    }
    [data-lv-fx~="dot-wave"] > [data-lv-fx-layer="dot-wave"]::before,
    [data-lv-fx~="dot-wave"] > [data-lv-fx-layer="dot-wave"]::after {
      content: ""; position: absolute; inset: 0; border-radius: inherit;
      -webkit-mask: repeating-linear-gradient(135deg, #000 0, #000 calc(var(--lv-dotwave-band) * .2), transparent calc(var(--lv-dotwave-band) * .2), transparent var(--lv-dotwave-band)) 0 0 / var(--lv-dotwave-tile) var(--lv-dotwave-tile);
      mask: repeating-linear-gradient(135deg, #000 0, #000 calc(var(--lv-dotwave-band) * .2), transparent calc(var(--lv-dotwave-band) * .2), transparent var(--lv-dotwave-band)) 0 0 / var(--lv-dotwave-tile) var(--lv-dotwave-tile);
      animation: lv-dotwave-step calc(2800ms * var(--lv-fx-speed)) steps(14, jump-end) infinite;
    }
    /* full-bright band, and a trailing mid-bright band two steps behind */
    [data-lv-fx~="dot-wave"] > [data-lv-fx-layer="dot-wave"]::before {
      background: radial-gradient(circle at center, var(--lv-dotwave-lit) calc(var(--lv-dotwave-size) / 2),
        transparent calc(var(--lv-dotwave-size) / 2 + 0.5px)) 0 0 / var(--lv-dotwave-pitch) var(--lv-dotwave-pitch);
    }
    [data-lv-fx~="dot-wave"] > [data-lv-fx-layer="dot-wave"]::after {
      background: radial-gradient(circle at center, var(--lv-dotwave-mid) calc(var(--lv-dotwave-size) / 2),
        transparent calc(var(--lv-dotwave-size) / 2 + 0.5px)) 0 0 / var(--lv-dotwave-pitch) var(--lv-dotwave-pitch);
      animation-delay: calc(-2800ms * var(--lv-fx-speed) * 10 / 14);
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="dot-wave"] > [data-lv-fx-layer="dot-wave"]::before,
      [data-lv-fx~="dot-wave"] > [data-lv-fx-layer="dot-wave"]::after { animation: none; }
    }
    [data-lv-fx~="dot-wave"] > [data-lv-fx-layer="dot-wave"][data-reduced]::before,
    [data-lv-fx~="dot-wave"] > [data-lv-fx-layer="dot-wave"][data-reduced]::after { animation: none; }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'dot-wave');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    el.prepend(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:340px;padding:28px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#0c0c10;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif"><div style="font-weight:600;font-size:18px;margin-bottom:6px">Built for speed</div><div style="opacity:.65">Every dot a tiny signal, pulsing in step.</div></div>`,
  source: 'linear.app — library/specs/linear.md#1',
  credits: [],
});
