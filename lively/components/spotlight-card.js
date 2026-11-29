// Spotlight card: a soft light follows the pointer inside the card and the card's border brightens near it.
// Adapted from magicuidesign/magicui apps/www/registry/magicui/magic-card.tsx, MIT, (c) Magic UI, and
// unovue/inspira-ui card-spotlight/CardSpotlight.vue, MIT, (c) Inspira UI. Re-written as vanilla JS:
// pointer coords -> --lv-mx/--lv-my on a layer span, radial-gradient glow plus a masked ring.
Lively.component({
  name: 'spotlight-card',
  label: 'Spotlight',
  category: 'hover',
  vibe: ['premium', 'techy', 'minimal'],
  example: 'add a spotlight to these cards',
  match: /\b(spotlight(?:s|ed)?|(?:the )?light follows? (?:the |my )?(?:cursor|mouse|pointer)|(?:cursor|mouse|pointer) (?:glow|light)|glow(?:s|ing)? (?:that )?follows? (?:the |my )?(?:cursor|mouse|pointer))\b/,
  target: 'children',
  vars: {
    '--lv-spotlight-size': ['<length>', '320px'],
    '--lv-spotlight-ring': ['<length>', '1px'],
  },
  css: `
    [data-lv-fx~="spotlight-card"] > [data-lv-fx-layer="spotlight-card"] {
      --lv-mx: 50%; --lv-my: 50%;
      --lv-sp-a: calc(var(--lv-fx-in) * var(--lv-fx-strength));
      position: absolute; inset: -1px; border-radius: inherit; pointer-events: none; z-index: 1;
      opacity: 0; transition: opacity calc(.35s * var(--lv-fx-speed)) ease;
    }
    [data-lv-fx~="spotlight-card"] > [data-lv-fx-layer="spotlight-card"][data-on] { opacity: 1; }
    [data-lv-fx~="spotlight-card"] > [data-lv-fx-layer="spotlight-card"]::before,
    [data-lv-fx~="spotlight-card"] > [data-lv-fx-layer="spotlight-card"]::after {
      content: ""; position: absolute; inset: 0; border-radius: inherit;
    }
    [data-lv-fx~="spotlight-card"] > [data-lv-fx-layer="spotlight-card"]::before {
      background: radial-gradient(circle var(--lv-spotlight-size) at var(--lv-mx) var(--lv-my),
        color-mix(in srgb, var(--lv-fx-color) calc(22% * min(1, var(--lv-sp-a))), transparent),
        transparent 70%);
    }
    [data-lv-fx~="spotlight-card"] > [data-lv-fx-layer="spotlight-card"]::after {
      padding: var(--lv-spotlight-ring);
      background: radial-gradient(circle calc(var(--lv-spotlight-size) * .65) at var(--lv-mx) var(--lv-my),
        color-mix(in srgb, color-mix(in srgb, var(--lv-fx-color) 60%, white) calc(100% * min(1, var(--lv-sp-a))), transparent),
        transparent 70%);
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="spotlight-card"] > [data-lv-fx-layer="spotlight-card"] { transition: none; }
    }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'spotlight-card');
    layer.setAttribute('aria-hidden', 'true');
    el.append(layer);
    let raf = 0, x = 0, y = 0;
    const paint = () => {
      raf = 0;
      layer.style.setProperty('--lv-mx', x + 'px');
      layer.style.setProperty('--lv-my', y + 'px');
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      x = e.clientX - r.left; y = e.clientY - r.top;
      layer.setAttribute('data-on', '');
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const leave = () => layer.removeAttribute('data-on');
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;width:640px;max-width:100%">${[['Voice editing', 'castle'], ['Live preview', 'coast'], ['Undo anything', 'forest-falls']].map(([t, img]) => `<div style="padding:14px 14px 20px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#14141c;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif"><img src="/lively/components/media/${img}.jpg" alt="" style="display:block;width:100%;height:96px;object-fit:cover;border-radius:10px;margin-bottom:14px"><div style="font-weight:600;font-size:16px;margin-bottom:6px">${t}</div><div style="opacity:.6">Move your cursor across the card.</div></div>`).join('')}</div>`,
  source: 'library/sources.md — Spotlight / glow-follow card',
  credits: [
    { name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'adapted from magic-card (pointer-tracked radial gradient + masked border)' },
    { name: 'Inspira UI', url: 'https://github.com/unovue/inspira-ui', license: 'MIT', use: 'adapted from card-spotlight' },
  ],
});
