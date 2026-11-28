// Fill on hover: a fill in --lv-fx-color expands as a circle from the pointer's entry point behind the label,
// the label colour inverts, and the element scales ~2% with an overshoot curve.
// Timing from library/specs/cuberto.md (#2): fill 0.5s cubic-bezier(0.4,0,0,1), anchor 0.6s cubic-bezier(0.34,5.56,0.64,1).
Lively.component({
  name: 'fill-pill',
  label: 'Fill on hover',
  category: 'hover',
  vibe: ['premium', 'bold', 'playful'],
  example: 'fill the button',
  match: /\b(fill(?:s|ing)? (?:the |this |that )?(?:button|pill|link)s?|fill on hover|liquid fill|hover fill|pill fill)\b/,
  target: 'self',
  vars: {
    '--lv-fill-ink': ['<color>', '#0b0b10'],
    '--lv-fill-scale': ['<number>', '0.02'],
    '--lv-fill-x': ['<percentage>', '50%', 'internal'],
    '--lv-fill-y': ['<percentage>', '100%', 'internal'],
  },
  css: `
    [data-lv-fx~="fill-pill"] {
      transition: color calc(0.4s * var(--lv-fx-speed)) ease, scale calc(0.6s * var(--lv-fx-speed)) cubic-bezier(0.34, 5.56, 0.64, 1);
    }
    [data-lv-fx~="fill-pill"]:hover, [data-lv-fx~="fill-pill"]:focus-visible {
      color: var(--lv-fill-ink) !important;
      scale: calc(1 + var(--lv-fill-scale) * var(--lv-fx-strength) * var(--lv-fx-in));
    }
    [data-lv-fx~="fill-pill"] > [data-lv-fx-layer="fill-pill"] {
      position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none;
      background: var(--lv-fx-color);
      clip-path: circle(0% at var(--lv-fill-x) var(--lv-fill-y));
      transition: clip-path calc(0.5s * var(--lv-fx-speed)) cubic-bezier(0.4, 0, 0, 1);
    }
    [data-lv-fx~="fill-pill"]:hover > [data-lv-fx-layer="fill-pill"],
    [data-lv-fx~="fill-pill"]:focus-visible > [data-lv-fx-layer="fill-pill"] {
      clip-path: circle(calc(150% * var(--lv-fx-in)) at var(--lv-fill-x) var(--lv-fill-y));
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="fill-pill"] { transition: color .2s ease; }
      [data-lv-fx~="fill-pill"]:hover { scale: none; }
      [data-lv-fx~="fill-pill"] > [data-lv-fx-layer="fill-pill"] { transition: none; }
    }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'fill-pill');
    layer.setAttribute('aria-hidden', 'true');
    el.prepend(layer);
    const track = (e) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      el.style.setProperty('--lv-fill-x', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      el.style.setProperty('--lv-fill-y', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    };
    el.addEventListener('pointerenter', track);
    el.addEventListener('pointerleave', track);
    return () => {
      el.removeEventListener('pointerenter', track);
      el.removeEventListener('pointerleave', track);
      layer.remove();
      el.style.removeProperty('--lv-fill-x');
      el.style.removeProperty('--lv-fill-y');
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="display:flex;padding:24px"><a href="#" data-demo-target style="display:inline-block;padding:14px 30px;border-radius:999px;border:1px solid rgba(255,255,255,.6);color:#fff;font:500 15px/1.2 system-ui,sans-serif;text-decoration:none">View all projects</a></div>`,
  source: 'cuberto.com — library/specs/cuberto.md#2',
  credits: [],
});
