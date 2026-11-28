// Gradient rim: a full multi-colour conic-gradient rim rotates continuously around the element.
// Technique: same masked-ring layer as orbit-border (registered angle -> conic-gradient, mask-composite exclude),
// but the gradient wraps all the way round in three hues: --lv-fx-color plus two companions rotated +120deg / +240deg.
// Original code; timing (4s loop) from library/scout/effects-scout-2026-11-03.json (animated-gradient-border).
Lively.component({
  name: 'gradient-rim',
  label: 'Gradient rim',
  category: 'border',
  vibe: ['techy', 'bold'],
  example: 'add a rainbow border',
  match: /\b((?:(?:spinning|rotating|animated|moving) )?(?:rainbow|gradient|colou?rful|multi-?colou?r(?:ed)?) borders?|borders? (?:with|in) (?:a )?(?:rainbow|gradient))\b/,
  target: 'self',
  vars: {
    '--lv-rim-angle': ['<angle>', '0deg', 'internal'],
    '--lv-rim-width': ['<length>', '2px'],
  },
  css: `
    @keyframes lv-rim-spin { to { --lv-rim-angle: 360deg; } }
    [data-lv-fx~="gradient-rim"] > [data-lv-fx-layer="gradient-rim"] {
      --lv-rim-c1: var(--lv-fx-color);
      --lv-rim-c2: color-mix(in srgb, var(--lv-fx-color) 40%, #00d4ff);
      --lv-rim-c3: color-mix(in srgb, var(--lv-fx-color) 40%, #ff4fa3);
      position: absolute; inset: -1px; border-radius: inherit; pointer-events: none; z-index: 1;
      opacity: calc(var(--lv-fx-in) * min(1, var(--lv-fx-strength)));
      animation: lv-rim-spin calc(4s * var(--lv-fx-speed)) linear infinite;
      filter: drop-shadow(0 0 calc(6px * var(--lv-fx-strength)) color-mix(in srgb, var(--lv-rim-c1) 45%, transparent));
    }
    @supports (color: oklch(from red l c calc(h + 120))) {
      [data-lv-fx~="gradient-rim"] > [data-lv-fx-layer="gradient-rim"] {
        --lv-rim-c2: oklch(from var(--lv-fx-color) l c calc(h + 120));
        --lv-rim-c3: oklch(from var(--lv-fx-color) l c calc(h + 240));
      }
    }
    [data-lv-fx~="gradient-rim"] > [data-lv-fx-layer="gradient-rim"]::before {
      content: ""; position: absolute; inset: 0; border-radius: inherit;
      padding: var(--lv-rim-width);
      background: conic-gradient(from var(--lv-rim-angle), var(--lv-rim-c1), var(--lv-rim-c2), var(--lv-rim-c3), var(--lv-rim-c1));
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="gradient-rim"] > [data-lv-fx-layer="gradient-rim"] { animation: none; }
    }
    [data-lv-fx~="gradient-rim"] > [data-lv-fx-layer="gradient-rim"][data-reduced] { animation: none; }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'gradient-rim');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    el.append(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:320px;padding:24px;border-radius:20px;border:1px solid rgba(255,255,255,.08);background:#14141c;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif"><div style="font-weight:600;font-size:17px;margin-bottom:6px">Pro plan</div><div style="opacity:.65">Unlimited projects, priority support, and a rim that never sits still.</div></div>`,
  source: 'web research — library/scout/effects-scout-2026-11-03.json',
  credits: [],
});
