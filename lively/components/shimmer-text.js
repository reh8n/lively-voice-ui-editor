// Technique: background-clip:text with an animated background-position gradient band
// (cf. Motion-Primitives text-shimmer, https://github.com/ibelick/motion-primitives,
// components/core/text-shimmer.tsx, MIT). Pure CSS; written from scratch, no setup needed.
Lively.component({
  name: 'shimmer-text',
  label: 'Shimmer text',
  category: 'text',
  vibe: ['premium', 'minimal', 'techy'],
  example: 'make the text shimmer',
  match: /\b(shimmer(?:ing|y)?|shine (?:across|over|along) (?:the |this |that )?(?:text|words|headline|title|label)|(?:make|let) (?:the |this |that )?(?:text|words|headline|title|label) (?:shine|glint|gleam|sparkle)|moving (?:highlight|glint) (?:on|across|over) (?:the |this |that )?(?:text|words|label))\b/,
  target: 'self',
  vars: {
    '--lv-shimmer-width': ['<percentage>', '22%'],   // half-width of the bright band, relative to the sweep track
    '--lv-shimmer-pause': ['<percentage>', '35%'],   // share of each loop spent resting with no band
  },
  css: `
    @media (prefers-reduced-motion: no-preference) {
      [data-lv-fx~="shimmer-text"] {
        --lv-shimmer-hot: color-mix(in srgb, var(--lv-fx-color), white 55%);
        --lv-shimmer-a: min(100%, calc(100% * var(--lv-fx-in) * var(--lv-fx-strength)));
        --lv-shimmer-band: color-mix(in srgb, var(--lv-shimmer-hot) var(--lv-shimmer-a), transparent);
        background-image:
          linear-gradient(100deg, transparent calc(50% - var(--lv-shimmer-width)), var(--lv-shimmer-band) 50%, transparent calc(50% + var(--lv-shimmer-width))),
          linear-gradient(currentColor, currentColor);
        background-size: 250% 100%, 100% 100%;
        background-repeat: no-repeat;
        background-position-x: 100%, 0;
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: lv-shimmer-sweep calc(2.4s * var(--lv-fx-speed)) linear infinite;
      }
      @keyframes lv-shimmer-sweep {
        0% { background-position-x: 100%, 0; }
        65%, 100% { background-position-x: 0%, 0; }
      }
    }
  `,
  demo: `<div style="padding:56px 32px;border-radius:16px;background:radial-gradient(120% 140% at 50% 0%,#1d1b2e,#0b0b12);font-family:system-ui,sans-serif">
    <div data-demo-target style="text-align:center;color:#9a97b4">
      <h2 style="margin:0;font-size:44px;line-height:1.1;letter-spacing:-0.02em;font-weight:650">Ship the <em>whole</em> thing by voice</h2>
      <p style="margin:18px 0 0;font-size:15px;opacity:.75">Thinking…</p>
    </div>
  </div>`,
  source: 'linear.app — library/specs/linear.md#component-2-shimmer-sweep-text',
  credits: [{ name: 'Motion-Primitives', url: 'https://github.com/ibelick/motion-primitives', license: 'MIT', use: 'technique reference (text-shimmer)' }],
});
