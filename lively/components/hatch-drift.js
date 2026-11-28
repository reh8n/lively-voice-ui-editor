// Hatch drift: fine 45-degree stripes behind the content slowly drift diagonally. 64px every 6s, linear, infinite.
// Technique: pure CSS repeating-linear-gradient on a layer span, background-position animated by a whole number of
// stripe periods so the loop is seamless. Timing follows library/specs/basement.md (component 1); code is original.
Lively.component({
  name: 'hatch-drift',
  label: 'Hatch drift',
  category: 'background',
  vibe: ['retro', 'techy', 'minimal'],
  example: 'add a hatch pattern background',
  match: /\b(hatch(?:ed|ing)? (?:pattern|lines|texture|background)|hatch pattern|diagonal (?:stripes|lines|hatch\w*)|striped background|(?:moving|drifting|animated) stripes)\b/,
  target: 'self',
  vars: {
    '--lv-hatch-gap': ['<length>', '5.657px'],
    '--lv-hatch-thickness': ['<length>', '1px'],
    '--lv-hatch-drift': ['<length>', '64px', 'internal'],
  },
  css: `
    @keyframes lv-hatch-drift {
      from { background-position: 0 0; }
      to   { background-position: var(--lv-hatch-drift) 0; }
    }
    [data-lv-fx~="hatch-drift"] > [data-lv-fx-layer="hatch-drift"] {
      /* 8 stripe periods along x: one period along the 45deg gradient is gap, i.e. gap * sqrt(2) in x */
      --lv-hatch-drift: calc(var(--lv-hatch-gap) * 11.3137);
      --lv-hatch-line: color-mix(in srgb, var(--lv-fx-color) min(100%, calc(22% * var(--lv-fx-in) * var(--lv-fx-strength))), transparent);
      position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none;
      background-image: repeating-linear-gradient(45deg,
        var(--lv-hatch-line) 0, var(--lv-hatch-line) var(--lv-hatch-thickness),
        transparent var(--lv-hatch-thickness), transparent var(--lv-hatch-gap));
      animation: lv-hatch-drift calc(6s * var(--lv-fx-speed)) linear infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="hatch-drift"] > [data-lv-fx-layer="hatch-drift"] { animation: none; }
    }
    [data-lv-fx~="hatch-drift"] > [data-lv-fx-layer="hatch-drift"][data-reduced] { animation: none; }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'hatch-drift');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    el.prepend(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:340px;padding:28px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#101014;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif"><div style="font-weight:600;font-size:18px;margin-bottom:6px">Let's make an impact together</div><div style="opacity:.65">hello@example.com</div></div>`,
  source: 'basement.studio — library/specs/basement.md#1',
  credits: [],
});
