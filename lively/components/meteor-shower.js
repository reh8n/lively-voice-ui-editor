// Meteor shower: thin glowing streaks with fading tails shoot diagonally across the section at random intervals.
// Technique: setup() adds one aria-hidden layer with N tiny spans; each gets a random start point, duration (2-10s) and
// delay, and all share one CSS keyframe that rotates by --lv-meteor-angle and slides along it, fading out after 70%.
// Timing follows the Magic UI Meteors demo (rotate 215deg, 500px travel, linear); code is original.
Lively.component({
  name: 'meteor-shower',
  label: 'Meteor shower',
  category: 'background',
  vibe: ['techy', 'calm'],
  example: 'add a meteor shower background',
  match: /\b(meteors?(?: shower)?|shooting stars?|falling stars?|streaks? (?:flying|shooting|flies|shoots) across)\b/,
  target: 'self',
  vars: {
    '--lv-meteor-count': ['<integer>', '18'],
    '--lv-meteor-angle': ['<angle>', '215deg'],
    '--lv-meteor-travel': ['<length>', '500px'],
  },
  css: `
    @keyframes lv-meteor-fall {
      0%   { transform: rotate(var(--lv-meteor-angle)) translateX(0); opacity: 1; }
      70%  { opacity: 1; }
      100% { transform: rotate(var(--lv-meteor-angle)) translateX(calc(var(--lv-meteor-travel) * -1)); opacity: 0; }
    }
    [data-lv-fx~="meteor-shower"] > [data-lv-fx-layer="meteor-shower"] {
      position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; overflow: hidden;
      opacity: calc(var(--lv-fx-in) * min(1, var(--lv-fx-strength)));
    }
    [data-lv-fx~="meteor-shower"] > [data-lv-fx-layer="meteor-shower"] > i {
      position: absolute; display: block; left: var(--x); top: var(--y); width: 2px; height: 2px; border-radius: 50%;
      background: var(--lv-fx-color); box-shadow: 0 0 0 1px color-mix(in srgb, var(--lv-fx-color) 10%, transparent);
      animation: lv-meteor-fall calc(var(--d) * var(--lv-fx-speed)) linear var(--w) infinite both;
    }
    [data-lv-fx~="meteor-shower"] > [data-lv-fx-layer="meteor-shower"] > i::before {
      content: ""; position: absolute; top: 50%; left: 100%; width: 50px; height: 1px; transform: translateY(-50%);
      background: linear-gradient(90deg, var(--lv-fx-color), transparent);
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="meteor-shower"] > [data-lv-fx-layer="meteor-shower"] { display: none; }
    }
    [data-lv-fx~="meteor-shower"] > [data-lv-fx-layer="meteor-shower"][data-reduced] { display: none; }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'meteor-shower');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    const n = Math.min(60, Math.max(0, Math.round(parseFloat(getComputedStyle(el).getPropertyValue('--lv-meteor-count')) || 18)));
    for (let i = 0; i < n; i++) {
      const m = document.createElement('i');
      m.style.cssText = `--x:${Math.round(Math.random() * 100)}%;--y:${Math.round(Math.random() * 50)}%;--d:${(2 + Math.random() * 8).toFixed(2)}s;--w:${(-Math.random() * 10).toFixed(2)}s`;
      layer.append(m);
    }
    el.prepend(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:340px;padding:28px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#0b0b12;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;min-height:120px"><div style="font-weight:600;font-size:18px;margin-bottom:6px">Shooting stars across the card</div><div style="opacity:.7">Text and links stay readable and clickable on top.</div></div>`,
  source: 'Magic UI Meteors — library/scout/effects-scout-v2-2026-11-03.json',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'timing and keyframe reference (meteors.tsx)' }],
});
