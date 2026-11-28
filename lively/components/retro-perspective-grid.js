// Retro perspective grid: a neon grid floor recedes to a horizon and scrolls toward the viewer. 15s linear loop.
// Technique: pure CSS. The clipped layer has perspective(200px); a child plane is tilted with rotateX; the plane's ::before
// is a tall two-gradient grid that translates by exactly one cell per loop (seamless). A top-down mask fakes the horizon.
// Timing/perspective follow the Magic UI RetroGrid CSS path (15s, 200px); code is original, WebGL path not used.
Lively.component({
  name: 'retro-perspective-grid',
  label: 'Retro grid floor',
  category: 'background',
  vibe: ['retro', 'bold'],
  example: 'add a synthwave grid floor to the hero',
  match: /\b(retro (?:perspective )?grid|synth ?wave|vapor ?wave|outrun|80s (?:neon )?(?:floor )?grid|neon (?:floor )?grid|tron[- ]style grid|perspective grid|grid floor)\b/,
  target: 'self',
  vars: {
    '--lv-rgrid-angle': ['<angle>', '65deg'],
    '--lv-rgrid-cell': ['<length>', '48px'],
  },
  css: `
    @keyframes lv-rgrid-scroll { from { transform: translateY(0); } to { transform: translateY(var(--lv-rgrid-cell)); } }
    [data-lv-fx~="retro-perspective-grid"] > [data-lv-fx-layer="retro-perspective-grid"] {
      position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; overflow: hidden;
      perspective: 200px; perspective-origin: 50% 0;
      opacity: calc(var(--lv-fx-in) * min(1, var(--lv-fx-strength)));
      -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 55%);
      mask-image: linear-gradient(to bottom, transparent 0%, #000 55%);
    }
    [data-lv-fx~="retro-perspective-grid"] > [data-lv-fx-layer="retro-perspective-grid"] > i {
      position: absolute; display: block; inset: 0; transform-origin: 50% 0; transform: rotateX(var(--lv-rgrid-angle));
    }
    [data-lv-fx~="retro-perspective-grid"] > [data-lv-fx-layer="retro-perspective-grid"] > i::before {
      content: ""; position: absolute; left: -150%; width: 400%; top: calc(var(--lv-rgrid-cell) * -1); height: 300%;
      --lv-rgrid-line: color-mix(in srgb, var(--lv-fx-color) 45%, transparent);
      background-image: linear-gradient(var(--lv-rgrid-line) 0 2px, transparent 2px), linear-gradient(90deg, var(--lv-rgrid-line) 0 2px, transparent 2px);
      background-size: var(--lv-rgrid-cell) var(--lv-rgrid-cell);
      animation: lv-rgrid-scroll calc(15s * var(--lv-fx-speed) * var(--lv-rgrid-cell) / 600px) linear infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="retro-perspective-grid"] > [data-lv-fx-layer="retro-perspective-grid"] > i::before { animation: none; }
    }
    [data-lv-fx~="retro-perspective-grid"] > [data-lv-fx-layer="retro-perspective-grid"][data-reduced] > i::before { animation: none; }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'retro-perspective-grid');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    layer.append(document.createElement('i'));
    el.prepend(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:340px;padding:28px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#0d0816;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;min-height:120px"><div style="font-weight:600;font-size:18px;margin-bottom:6px">Neon grid floor</div><div style="opacity:.7">Text and links stay readable and clickable on top.</div></div>`,
  source: 'Magic UI RetroGrid (CSS path) — library/scout/effects-scout-v2-2026-11-03.json',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'perspective and timing reference (retro-grid.tsx)' }],
});
