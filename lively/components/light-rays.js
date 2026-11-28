// Light rays: soft god-rays fan down from the top of the section, each beam swaying and fading at its own pace.
// Technique: setup() adds one clipped layer with N tall gradient spans anchored at the top, each with its own angle,
// sway, cycle length (14s x 0.75-1.25) and a random negative delay; one shared CSS keyframe animates opacity + a small
// rotate, and the layer is blurred. Timing follows the Magic UI LightRays demo (7 rays, blur 36, 14s); code is original.
Lively.component({
  name: 'light-rays',
  label: 'Light rays',
  category: 'background',
  vibe: ['calm', 'premium'],
  example: 'add god rays from the top of the section',
  match: /\b(god[- ]?rays?|light (?:rays|beams|shafts)|sun ?beams?|rays of light|beams? (?:of light )?shining down|soft spotlight rays)\b/,
  target: 'self',
  vars: {
    '--lv-rays-count': ['<integer>', '7'],
    '--lv-rays-blur': ['<length>', '36px'],
    '--lv-rays-length': ['<percentage>', '110%'],
  },
  css: `
    @keyframes lv-ray-sway {
      0%, 100% { opacity: 0; transform: rotate(calc(var(--r) - var(--s))); }
      50%      { opacity: calc(var(--p) * var(--lv-fx-in) * var(--lv-fx-strength)); transform: rotate(calc(var(--r) + var(--s))); }
    }
    [data-lv-fx~="light-rays"] > [data-lv-fx-layer="light-rays"] {
      position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; overflow: hidden;
    }
    [data-lv-fx~="light-rays"] > [data-lv-fx-layer="light-rays"] > i {
      position: absolute; display: block; top: -10%; left: var(--x); width: var(--w); height: var(--lv-rays-length);
      margin-left: calc(var(--w) / -2); transform-origin: 50% 0; filter: blur(var(--lv-rays-blur));
      background: linear-gradient(180deg, var(--lv-fx-color), color-mix(in srgb, var(--lv-fx-color) 25%, transparent) 55%, transparent);
      animation: lv-ray-sway calc(var(--c) * var(--lv-fx-speed)) ease-in-out var(--dl) infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="light-rays"] > [data-lv-fx-layer="light-rays"] > i { animation: none; opacity: calc(var(--p) * .7 * var(--lv-fx-in) * var(--lv-fx-strength)); transform: rotate(var(--r)); }
    }
    [data-lv-fx~="light-rays"] > [data-lv-fx-layer="light-rays"][data-reduced] > i { animation: none; opacity: calc(var(--p) * .7 * var(--lv-fx-in) * var(--lv-fx-strength)); transform: rotate(var(--r)); }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'light-rays');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    const n = Math.min(16, Math.max(0, Math.round(parseFloat(getComputedStyle(el).getPropertyValue('--lv-rays-count')) || 7)));
    for (let i = 0; i < n; i++) {
      const x = 8 + ((i + 0.5) / n) * 84 + (Math.random() - 0.5) * 8;
      const cycle = 14 * (0.75 + Math.random() * 0.5);
      const r = ((x - 50) * 0.55 + (Math.random() - 0.5) * 16) * -1;
      const ray = document.createElement('i');
      ray.style.cssText = `--x:${x.toFixed(1)}%;--w:${(6 + Math.random() * 8).toFixed(1)}%;--r:${r.toFixed(1)}deg;--s:${(2 + Math.random() * 4).toFixed(1)}deg;--p:${(0.55 + Math.random() * 0.3).toFixed(2)};--c:${cycle.toFixed(2)}s;--dl:${(-Math.random() * cycle).toFixed(2)}s`;
      layer.append(ray);
    }
    el.prepend(layer);
    return () => {
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:340px;padding:28px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#0b0d12;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;min-height:120px"><div style="font-weight:600;font-size:18px;margin-bottom:6px">Sunbeams in the hero</div><div style="opacity:.7">Text and links stay readable and clickable on top.</div></div>`,
  source: 'Magic UI LightRays — library/scout/effects-scout-v2-2026-11-03.json',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'count, blur and timing reference (light-rays.tsx)' }],
});
