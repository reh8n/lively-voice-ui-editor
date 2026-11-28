// Film grain: a fine noise texture jitters over the section like analog film. 8s loop in 10 hard steps.
// Technique: pure CSS. The layer clips; its ::before is a 300% oversized SVG feTurbulence tile (data URI) placed at -100%
// whose transform jumps between offsets with steps(10), so it shivers instead of sliding. Original code; timing from the
// Magic UI NoiseTexture / CSS-Tricks grain writeups.
Lively.component({
  name: 'film-grain',
  label: 'Film grain',
  category: 'background',
  vibe: ['retro', 'premium', 'calm'],
  example: 'add film grain to the hero',
  match: /\b(film grain|grain(?:y|s)?(?: (?:texture|overlay|background|effect))?|noise (?:texture|overlay|effect)|animated noise|(?:look|looks|looking) like (?:old )?film|analog film)\b/,
  target: 'self',
  vars: {
    '--lv-grain-opacity': ['<number>', '0.14'],
    '--lv-grain-size': ['<length>', '200px'],
  },
  css: `
    @keyframes lv-grain-jitter {
      0%, 100% { transform: translate(0, 0); }
      10% { transform: translate(-5%, -10%); }
      20% { transform: translate(-15%, 5%); }
      30% { transform: translate(7%, -25%); }
      40% { transform: translate(-5%, 25%); }
      50% { transform: translate(-15%, 10%); }
      60% { transform: translate(15%, 0%); }
      70% { transform: translate(0%, 15%); }
      80% { transform: translate(3%, 35%); }
      90% { transform: translate(-10%, 10%); }
    }
    [data-lv-fx~="film-grain"] > [data-lv-fx-layer="film-grain"] {
      position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; overflow: hidden;
    }
    [data-lv-fx~="film-grain"] > [data-lv-fx-layer="film-grain"]::before {
      content: ""; position: absolute; left: -100%; top: -100%; width: 300%; height: 300%;
      opacity: calc(var(--lv-grain-opacity) * var(--lv-fx-in) * var(--lv-fx-strength));
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 6 0 0 -3  0 6 0 0 -3  0 6 0 0 -3  5 0 0 0 -2.3'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E");
      background-size: var(--lv-grain-size) var(--lv-grain-size);
      animation: lv-grain-jitter calc(8s * var(--lv-fx-speed)) steps(10) infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="film-grain"] > [data-lv-fx-layer="film-grain"]::before { animation: none; }
    }
    [data-lv-fx~="film-grain"] > [data-lv-fx-layer="film-grain"][data-reduced]::before { animation: none; }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'film-grain');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');

    el.prepend(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:340px;padding:28px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#14110f;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;min-height:120px"><div style="font-weight:600;font-size:18px;margin-bottom:6px">Shot on film</div><div style="opacity:.7">Text and links stay readable and clickable on top.</div></div>`,
  source: 'Magic UI NoiseTexture, CSS-Tricks grain — library/scout/effects-scout-v2-2026-11-03.json',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (noise-texture.tsx)' }],
});
