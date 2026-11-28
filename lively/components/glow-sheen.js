// Glow and sheen: on hover a two-layer coloured glow fades in behind the element and a diagonal sheen sweeps across once.
// Spec: library/specs/railway.md#2 (12px + 32px glow at 0.5 alpha, 0.25s cubic-bezier(.4,0,.2,1)).
// The glow lives on a layer (opacity transition) so box-shadow itself is never animated; the sheen is
// clipped by a wrapper span's overflow, not by the element. Original code.
Lively.component({
  name: 'glow-sheen',
  label: 'Glow and sheen',
  category: 'hover',
  vibe: ['bold', 'playful', 'techy', 'premium'],
  example: 'make the button shine on hover',
  match: /\b(?:glow(?:ing)? and sheen|glow(?:ing)? (?:and|with) (?:a )?shine|shiny (?:button|cta)|sheen (?:on|when)\w* hover\w*|sheen that \w+(?: \w+){0,3}|make (?:the |this |that )?(?:button|cta) (?:shine|glisten|gleam))(?: (?:on |when (?:i |you |it(?:'s| is) )?|while )hover(?:ed|ing|s)?)?\b/,
  target: 'self',
  vars: {
    '--lv-sheen-angle': ['<angle>', '105deg'],
    '--lv-sheen-alpha': ['<number>', '0.5'],
  },
  css: `
    @keyframes lv-sheen-sweep { from { translate: -130% 0; } to { translate: 330% 0; } }
    [data-lv-fx~="glow-sheen"] > [data-lv-fx-layer="glow-sheen"] {
      position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 0;
    }
    [data-lv-fx~="glow-sheen"] > [data-lv-fx-layer="glow-sheen"]::before {
      content: ""; position: absolute; inset: 0; border-radius: inherit;
      --lv-gs-a: calc(var(--lv-sheen-alpha) * var(--lv-fx-in));
      box-shadow:
        0 0 calc(12px * var(--lv-fx-strength)) 0 color-mix(in srgb, var(--lv-fx-color) calc(100% * var(--lv-gs-a)), transparent),
        0 0 calc(32px * var(--lv-fx-strength)) 0 color-mix(in srgb, color-mix(in srgb, var(--lv-fx-color) 60%, #6a2bdf) calc(100% * var(--lv-gs-a)), transparent);
      opacity: 0;
      transition: opacity calc(0.25s * var(--lv-fx-speed)) cubic-bezier(0.4, 0, 0.2, 1);
    }
    [data-lv-fx~="glow-sheen"]:hover > [data-lv-fx-layer="glow-sheen"]::before,
    [data-lv-fx~="glow-sheen"]:focus-visible > [data-lv-fx-layer="glow-sheen"]::before { opacity: 1; }
    [data-lv-fx~="glow-sheen"] > [data-lv-fx-layer="glow-sheen"] > span {
      position: absolute; inset: 0; border-radius: inherit; overflow: hidden;
    }
    [data-lv-fx~="glow-sheen"] > [data-lv-fx-layer="glow-sheen"] > span::before {
      content: ""; position: absolute; top: -10%; bottom: -10%; left: 0; width: 40%;
      translate: -130% 0; opacity: 0;
      background: linear-gradient(var(--lv-sheen-angle), transparent 0%,
        color-mix(in srgb, white calc(55% * var(--lv-fx-in) * min(1, var(--lv-fx-strength))), transparent) 50%, transparent 100%);
    }
    [data-lv-fx~="glow-sheen"]:hover > [data-lv-fx-layer="glow-sheen"] > span::before {
      opacity: 1;
      animation: lv-sheen-sweep calc(0.7s * var(--lv-fx-speed)) cubic-bezier(0.4, 0, 0.2, 1) 1 both;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="glow-sheen"] > [data-lv-fx-layer="glow-sheen"] > span { display: none; }
      [data-lv-fx~="glow-sheen"] > [data-lv-fx-layer="glow-sheen"]::before { transition: none; }
    }
    [data-lv-fx~="glow-sheen"] > [data-lv-fx-layer="glow-sheen"][data-reduced] > span { display: none; }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    const cs = getComputedStyle(el);
    if (cs.position === 'static') el.style.position = 'relative';
    if (cs.zIndex === 'auto') el.style.isolation = 'isolate';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'glow-sheen');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    layer.append(document.createElement('span'));
    el.append(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="display:flex;justify-content:center;padding:28px"><button data-demo-target style="border:0;cursor:pointer;padding:14px 30px;border-radius:999px;background:linear-gradient(90deg,#c026d3,#662bdf);color:#fff;font:600 16px system-ui,sans-serif">Deploy now</button></div>`,
  source: 'railway.app — library/specs/railway.md#2',
  credits: [],
});
