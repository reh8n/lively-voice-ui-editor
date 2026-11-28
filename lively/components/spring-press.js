// Technique: a damped spring (zeta 0.826, about 1% overshoot) sampled into a CSS linear() easing,
// applied to the `scale` property so hover and :active share one spring. Pure CSS; the stops were
// generated with x(t) = 1 - e^(-zeta*w*t) * (cos(wd*t) + zeta*w/wd * sin(wd*t)), then pasted in.
// cf. clerk.com spring-curve easing, library/specs/clerk.md.
Lively.component({
  name: 'spring-press',
  label: 'Spring press',
  category: 'hover',
  vibe: ['playful', 'premium', 'minimal'],
  example: 'make the button springy',
  match: /\b(springy|spring(?:-| )?(?:press|click|button|effect|physics|easing)|spring(?:-| )?loaded|(?:make|give) (?:it|this|that|them|the \w+) (?:a )?spring)\b/,
  target: 'self',
  vars: {
    '--lv-springpress-squish': ['<number>', '0.94'],   // scale while pressed
    '--lv-springpress-hover': ['<number>', '1.02'],    // scale while hovered
    '--lv-springpress-duration': ['<time>', '0.5s'],   // length of each spring
  },
  css: `
    [data-lv-fx~="spring-press"] {
      --lv-spring: linear(0 0%, 0.0786 3.6%, 0.2449 7.1%, 0.4298 10.7%, 0.5976 14.3%, 0.7339 17.9%, 0.836 21.4%, 0.9076 25%, 0.9547 28.6%, 0.9834 32.1%, 0.9994 35.7%, 1.0071 39.3%, 1.0098 42.9%, 1.0097 46.4%, 1.0083 50%, 1.0065 53.6%, 1.0047 57.1%, 1.0032 60.7%, 1.002 64.3%, 1.0012 67.9%, 1.0006 71.4%, 1.0003 75%, 1.0001 78.6%, 1 82.1%, 0.9999 85.7%, 0.9999 89.3%, 0.9999 92.9%, 0.9999 96.4%, 1);
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }
    @media (prefers-reduced-motion: no-preference) {
      [data-lv-fx~="spring-press"] {
        scale: 1;
        transition: scale calc(var(--lv-springpress-duration) * var(--lv-fx-speed)) cubic-bezier(0.34, 1.4, 0.64, 1);
        transition-timing-function: var(--lv-spring);
      }
      [data-lv-fx~="spring-press"]:hover {
        scale: calc(1 + (var(--lv-springpress-hover) - 1) * var(--lv-fx-strength) * var(--lv-fx-in));
      }
      [data-lv-fx~="spring-press"]:active {
        scale: calc(1 - (1 - var(--lv-springpress-squish)) * var(--lv-fx-strength) * var(--lv-fx-in));
      }
    }
  `,
  demo: `<div style="display:flex;gap:16px;align-items:center;justify-content:center;padding:56px 32px;border-radius:16px;background:radial-gradient(120% 140% at 50% 0%,#1d1b2e,#0b0b12);font-family:system-ui,sans-serif">
    <button data-demo-target style="appearance:none;border:0;cursor:pointer;padding:14px 28px;border-radius:12px;background:#8b6cff;color:#fff;font:600 16px system-ui,sans-serif;box-shadow:0 8px 24px rgba(139,108,255,.35)">Press and hold me</button>
    <span style="color:#9a97b4;font-size:14px">hover, then click</span>
  </div>`,
  source: 'clerk.com — library/specs/clerk.md#component-1-spring-easing-baked-into-css-linear',
  credits: [],
});
