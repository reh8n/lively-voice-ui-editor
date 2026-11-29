// 3D tilt: the element rotates in 3D toward the pointer, with a moving glare, and eases back on leave.
// Adapted from ibelick/motion-primitives components/core/tilt.tsx, MIT, (c) ibelick.
// Pointer position -> rotateX/rotateY inside a perspective() transform; the original inline
// transform/transition/transform-style are stored and restored on cleanup.
// Note: the individual `rotate` property is applied outside `transform`, so a perspective() placed in
// `transform` would not affect it; perspective + rotation therefore live together in `transform`.
Lively.component({
  name: 'tilt-3d',
  label: '3D tilt',
  category: 'hover',
  vibe: ['premium', 'playful', 'techy'],
  example: 'add a 3d tilt to these cards',
  match: /\b(3[- ]?d tilt\w*|tilt\w* (?:it |them |these |the \w+ )?in 3[- ]?d|three[- ]?d tilt\w*|parallax tilt\w*|tilt\w* (?:it |them |these )?(?:toward|towards|to) (?:the |my )?(?:mouse|cursor|pointer))\b/,
  target: 'children',
  vars: {
    '--lv-tilt-max': ['<angle>', '10deg'],
    '--lv-tilt-perspective': ['<length>', '900px'],
  },
  css: `
    [data-lv-fx~="tilt-3d"] > [data-lv-fx-layer="tilt-3d"] {
      --lv-mx: 50%; --lv-my: 50%;
      position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 1;
      opacity: 0; transition: opacity calc(.4s * var(--lv-fx-speed)) ease;
      background: radial-gradient(circle at var(--lv-mx) var(--lv-my),
        rgba(255,255,255,calc(.22 * min(1, var(--lv-fx-in) * var(--lv-fx-strength)))), transparent 55%);
    }
    [data-lv-fx~="tilt-3d"] > [data-lv-fx-layer="tilt-3d"][data-on] { opacity: 1; }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation, transform: el.style.transform,
      transition: el.style.transition, transformStyle: el.style.transformStyle, willChange: el.style.willChange };
    const cs = getComputedStyle(el);
    if (cs.position === 'static') { el.style.position = 'relative'; el.style.isolation = 'isolate'; }
    const base = el.style.transform || (cs.transform !== 'none' ? cs.transform : '');
    el.style.transformStyle = 'preserve-3d';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'tilt-3d');
    layer.setAttribute('aria-hidden', 'true');
    el.append(layer);
    if (ctx.reduced) return () => {
      layer.remove();
      Object.assign(el.style, prev);
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
    const num = (name, d) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || d;
    const set = (rx, ry) => {
      const p = num('--lv-tilt-perspective', 900);
      el.style.transform = `perspective(${p}px) rotateX(${rx}deg) rotateY(${ry}deg)${base ? ' ' + base : ''}`;
    };
    let raf = 0, e0 = null;
    const frame = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e0.clientX - r.left) / r.width - .5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e0.clientY - r.top) / r.height - .5) * 2));
      const max = num('--lv-tilt-max', 10) * num('--lv-fx-strength', 1) * num('--lv-fx-in', 1);
      set(-ny * max, nx * max);
      layer.style.setProperty('--lv-mx', ((nx + 1) * 50) + '%');
      layer.style.setProperty('--lv-my', ((ny + 1) * 50) + '%');
    };
    const move = (e) => {
      e0 = e;
      el.style.transition = 'transform .12s ease-out';
      layer.setAttribute('data-on', '');
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const leave = () => {
      cancelAnimationFrame(raf); raf = 0;
      el.style.transition = `transform ${0.6 * num('--lv-fx-speed', 1)}s cubic-bezier(.2,.8,.2,1)`;
      el.style.transform = prev.transform;
      layer.removeAttribute('data-on');
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      layer.remove();
      Object.assign(el.style, prev);
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;width:640px;max-width:100%">${[['Voice editing', 'castle'], ['Live preview', 'coast'], ['Undo anything', 'forest-falls']].map(([t, img]) => `<div style="padding:14px 14px 20px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(160deg,#1c1c2a,#12121a);color:#e8e8f0;font:14px/1.5 system-ui,sans-serif"><img src="/lively/components/media/${img}.jpg" alt="" style="display:block;width:100%;height:96px;object-fit:cover;border-radius:10px;margin-bottom:14px"><div style="font-weight:600;font-size:16px;margin-bottom:6px">${t}</div><div style="opacity:.6">Hover and the card leans toward you.</div></div>`).join('')}</div>`,
  source: 'library/sources.md — Spotlight / glow-follow card (glare/tilt)',
  credits: [{ name: 'Motion-Primitives', url: 'https://github.com/ibelick/motion-primitives', license: 'MIT', use: 'adapted from tilt (pointer -> rotateX/rotateY with perspective)' }],
});
