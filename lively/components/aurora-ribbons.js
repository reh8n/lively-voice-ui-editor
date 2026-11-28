// Aurora ribbons: soft blurred bands of colour drift slowly across the section like northern lights. 60s linear loop.
// Technique: pure CSS. Two pseudo-elements on one clipped layer each stack colour bands (repeating-linear-gradient, 100deg)
// under a stripe mask of the same period, blurred 10px; background/mask-position slides by exactly one 300% / 200% period
// so the loop is seamless. The layer is faded at its edges with a radial mask. Original code; timing from Inspira UI's
// AuroraBackground (60s, 100deg, 300%/200%, blur 10px).
Lively.component({
  name: 'aurora-ribbons',
  label: 'Aurora ribbons',
  category: 'background',
  vibe: ['calm', 'premium'],
  example: 'add northern lights behind the hero',
  match: /\b(auroras?(?: (?:ribbons?|effect|background|lights?))?|northern lights|(?:soft |glowing )?colou?r(?:ed)? ribbons|dreamy (?:moving )?light bands)\b/,
  target: 'self',
  vars: {
    '--lv-aurora-blur': ['<length>', '10px'],
    '--lv-aurora-opacity': ['<number>', '0.6'],
  },
  css: `
    @keyframes lv-aurora-a { from { background-position: 50% 50%, 50% 50%; -webkit-mask-position: 50% 50%; mask-position: 50% 50%; }
                             to   { background-position: 350% 50%, 350% 50%; -webkit-mask-position: 350% 50%; mask-position: 350% 50%; } }
    @keyframes lv-aurora-b { from { -webkit-mask-position: 50% 50%; mask-position: 50% 50%; background-position: 50% 50%; }
                             to   { -webkit-mask-position: 250% 50%; mask-position: 250% 50%; background-position: 250% 50%; } }
    [data-lv-fx~="aurora-ribbons"] > [data-lv-fx-layer="aurora-ribbons"] {
      --lv-aurora-c1: var(--lv-fx-color);
      --lv-aurora-c2: color-mix(in srgb, var(--lv-fx-color) 45%, #38bdf8);
      --lv-aurora-c3: color-mix(in srgb, var(--lv-fx-color) 45%, #f472b6);
      position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; overflow: hidden;
      opacity: calc(var(--lv-aurora-opacity) * var(--lv-fx-in) * min(1.5, var(--lv-fx-strength)));
      -webkit-mask-image: radial-gradient(ellipse at 100% 0%, #000 10%, transparent 70%);
      mask-image: radial-gradient(ellipse at 100% 0%, #000 10%, transparent 70%);
    }
    [data-lv-fx~="aurora-ribbons"] > [data-lv-fx-layer="aurora-ribbons"]::before,
    [data-lv-fx~="aurora-ribbons"] > [data-lv-fx-layer="aurora-ribbons"]::after {
      content: ""; position: absolute; inset: -20px; filter: blur(var(--lv-aurora-blur));
      background-image:
        repeating-linear-gradient(100deg, var(--lv-aurora-c1) 10%, var(--lv-aurora-c2) 15%, var(--lv-aurora-c3) 20%, var(--lv-aurora-c2) 25%, var(--lv-aurora-c1) 30%),
        repeating-linear-gradient(100deg, transparent 0%, transparent 7%, color-mix(in srgb, var(--lv-aurora-c2) 50%, transparent) 10%, transparent 12%, transparent 16%);
      background-size: 300% 200%, 300% 200%;
      -webkit-mask-image: repeating-linear-gradient(100deg, #000 0%, #000 7%, transparent 10%, transparent 12%, #000 16%);
      mask-image: repeating-linear-gradient(100deg, #000 0%, #000 7%, transparent 10%, transparent 12%, #000 16%);
      -webkit-mask-size: 300% 200%; mask-size: 300% 200%;
      animation: lv-aurora-a calc(60s * var(--lv-fx-speed)) linear infinite;
    }
    [data-lv-fx~="aurora-ribbons"] > [data-lv-fx-layer="aurora-ribbons"]::after {
      background-size: 200% 100%, 200% 100%; -webkit-mask-size: 200% 100%; mask-size: 200% 100%;
      mix-blend-mode: screen; opacity: .6; animation: lv-aurora-b calc(90s * var(--lv-fx-speed)) linear infinite reverse;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="aurora-ribbons"] > [data-lv-fx-layer="aurora-ribbons"]::before,
      [data-lv-fx~="aurora-ribbons"] > [data-lv-fx-layer="aurora-ribbons"]::after { animation: none; }
    }
    [data-lv-fx~="aurora-ribbons"] > [data-lv-fx-layer="aurora-ribbons"][data-reduced]::before,
    [data-lv-fx~="aurora-ribbons"] > [data-lv-fx-layer="aurora-ribbons"][data-reduced]::after { animation: none; }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'aurora-ribbons');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');

    el.prepend(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:340px;padding:28px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#0a0d16;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;min-height:120px"><div style="font-weight:600;font-size:18px;margin-bottom:6px">Northern lights</div><div style="opacity:.7">Text and links stay readable and clickable on top.</div></div>`,
  source: 'Inspira UI AuroraBackground — library/scout/effects-scout-v2-2026-11-03.json',
  credits: [{ name: 'Inspira UI', url: 'https://github.com/unovue/inspira-ui', license: 'MIT', use: 'timing and gradient-geometry reference (AuroraBackground.vue)' }],
});
