// Orbit border: a bright arc of light travels around the element's border in bursts with short holds.
// Technique: registered angle custom property -> conic-gradient, masked to a ring (mask-composite exclude).
// Burst/hold timing follows library/specs/raycast.md (component 1). Ring/arc idea is the common
// border-beam / shine-border pattern (Magic UI, MIT); the code here is original.
Lively.component({
  name: 'orbit-border',
  label: 'Orbit border',
  category: 'background',
  vibe: ['premium', 'techy'],
  example: 'add a glowing border',
  match: /\b(glowing border|animated border|border glow|light (?:running |travel(?:l?ing)? )?around (?:the|its) border|orbit(?:ing)? border|border beam)\b/,
  target: 'self',
  vars: {
    '--lv-orbit-angle': ['<angle>', '0deg', 'internal'],
    '--lv-orbit-width': ['<length>', '2px'],
    '--lv-orbit-arc': ['<angle>', '90deg'],
  },
  css: `
    @keyframes lv-orbit-spin {
      0%    { --lv-orbit-angle: 0deg; }
      32.8% { --lv-orbit-angle: 0deg; }
      50%   { --lv-orbit-angle: 180deg; }
      82.8% { --lv-orbit-angle: 180deg; }
      100%  { --lv-orbit-angle: 360deg; }
    }
    [data-lv-fx~="orbit-border"] > [data-lv-fx-layer="orbit-border"] {
      --lv-orbit-a: calc(var(--lv-fx-in) * min(1, var(--lv-fx-strength)));
      --lv-orbit-head: color-mix(in srgb, var(--lv-fx-color) 55%, white);
      position: absolute; inset: -1px; border-radius: inherit; pointer-events: none; z-index: 1;
      animation: lv-orbit-spin calc(3s * var(--lv-fx-speed)) linear infinite;
      filter:
        drop-shadow(0 0 calc(2px * var(--lv-fx-strength)) color-mix(in srgb, var(--lv-fx-color) calc(100% * var(--lv-orbit-a)), transparent))
        drop-shadow(0 0 calc(10px * var(--lv-fx-strength)) color-mix(in srgb, var(--lv-fx-color) calc(80% * var(--lv-orbit-a)), transparent));
    }
    [data-lv-fx~="orbit-border"] > [data-lv-fx-layer="orbit-border"]::before {
      content: ""; position: absolute; inset: 0; border-radius: inherit;
      padding: var(--lv-orbit-width);
      background: conic-gradient(from var(--lv-orbit-angle),
        transparent 0deg,
        color-mix(in srgb, var(--lv-fx-color) calc(100% * var(--lv-orbit-a)), transparent) calc(var(--lv-orbit-arc) * .6),
        color-mix(in srgb, var(--lv-orbit-head) calc(100% * var(--lv-orbit-a)), transparent) var(--lv-orbit-arc),
        transparent calc(var(--lv-orbit-arc) + 1.5deg),
        transparent 360deg);
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="orbit-border"] > [data-lv-fx-layer="orbit-border"] { animation: none; filter: none; }
      [data-lv-fx~="orbit-border"] > [data-lv-fx-layer="orbit-border"]::before {
        background: color-mix(in srgb, var(--lv-fx-color) calc(35% * var(--lv-orbit-a)), transparent);
      }
    }
    [data-lv-fx~="orbit-border"] > [data-lv-fx-layer="orbit-border"][data-reduced] { animation: none; filter: none; }
    [data-lv-fx~="orbit-border"] > [data-lv-fx-layer="orbit-border"][data-reduced]::before {
      background: color-mix(in srgb, var(--lv-fx-color) calc(35% * var(--lv-orbit-a)), transparent);
    }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'orbit-border');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    el.append(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) {
        el.style[k] = prev[k];
      }
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:320px;padding:24px;border-radius:20px;border:1px solid rgba(255,255,255,.1);background:#14141c;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif"><div style="display:inline-block;padding:4px 12px;margin-bottom:12px;border-radius:999px;background:rgba(255,255,255,.08);font-size:12px">New: voice editing</div><div style="font-weight:600;font-size:17px;margin-bottom:6px">Ship it by voice</div><div style="opacity:.65">Say what you want changed and watch the page morph.</div></div>`,
  source: 'raycast.com — library/specs/raycast.md#1',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (border-beam, shine-border); no code copied' }],
});
