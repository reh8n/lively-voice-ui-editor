// Steering cursor: the system cursor is swapped (inside this element only) for an arrow that glides after the pointer on a
// spring and turns to face its direction of travel, squishing slightly while it moves.
// Technique: fixed pointer-events:none layer, spring integrated in rAF (only while the pointer is inside), rotate = atan2(v).
// Behaviour from library/scout/effects-scout-v2-2026-11-03.json (steering-cursor); code is original (Magic UI smooth-cursor was not copied).
Lively.component({
  name: 'steering-cursor',
  label: 'Steering cursor',
  category: 'cursor',
  vibe: ['playful', 'premium'],
  example: 'add an arrow cursor that follows with a spring',
  match: /\b(steering cursor|smooth cursor|spring cursor|arrow cursor|(?:rotating|turning|steering) (?:mouse )?(?:cursor|pointer)|cursor (?:that )?(?:turns|rotates|steers)(?: as i move)?|make the cursor glide|cursor glides?)\b/,
  target: 'self',
  vars: {
    '--lv-steer-stiffness': ['<number>', '400'],
    '--lv-steer-damping': ['<number>', '45'],
    '--lv-steer-size': ['<length>', '26px'],
  },
  css: `
    [data-lv-fx~="steering-cursor"][data-lv-cur], [data-lv-fx~="steering-cursor"][data-lv-cur] * { cursor: none !important; }
    [data-lv-fx~="steering-cursor"] > [data-lv-fx-layer="steering-cursor"] {
      position: fixed; left: 0; top: 0; z-index: 2147483000; pointer-events: none;
      width: var(--lv-steer-size); height: var(--lv-steer-size); will-change: transform;
      color: var(--lv-fx-color); opacity: 0; transition: opacity calc(.15s * var(--lv-fx-speed));
      filter: drop-shadow(0 2px 4px rgb(0 0 0 / .35));
    }
    [data-lv-fx~="steering-cursor"] > [data-lv-fx-layer="steering-cursor"][data-on] { opacity: var(--lv-fx-in); }
    [data-lv-fx~="steering-cursor"] > [data-lv-fx-layer="steering-cursor"] svg { display: block; width: 100%; height: 100%; }
  `,
  setup(el, ctx) {
    // Touch devices and reduced motion keep the native cursor
    if (ctx.reduced || !matchMedia('(pointer: fine)').matches) return () => {};
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'steering-cursor');
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2 L21 21 L12 16.5 L3 21 Z" fill="currentColor" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    el.append(layer);
    el.setAttribute('data-lv-cur', '');
    let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, ang = 0, sc = 1, raf = 0, last = 0, K = 400, C = 45;
    const tick = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      // damped spring toward the pointer (mass 1), semi-implicit Euler
      vx += (K * (tx - x) - C * vx) * dt; vy += (K * (ty - y) - C * vy) * dt;
      x += vx * dt; y += vy * dt;
      const speed = Math.hypot(vx, vy);
      if (speed > 40) {
        const want = Math.atan2(vy, vx) * 180 / Math.PI + 90; // arrow art points up
        ang += ((((want - ang) % 360) + 540) % 360 - 180) * Math.min(1, dt * 14);
      }
      sc += ((speed > 40 ? 0.95 : 1) - sc) * Math.min(1, dt * 12);
      layer.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${ang}deg) scale(${sc})`;
      raf = requestAnimationFrame(tick);
    };
    const move = (e) => { tx = e.clientX; ty = e.clientY; };
    const enter = (e) => {
      const cs = getComputedStyle(layer), speed = parseFloat(cs.getPropertyValue('--lv-fx-speed')) || 1;
      const str = parseFloat(cs.getPropertyValue('--lv-fx-strength')) || 1;
      K = (parseFloat(cs.getPropertyValue('--lv-steer-stiffness')) || 400) / speed;
      C = (parseFloat(cs.getPropertyValue('--lv-steer-damping')) || 45) / Math.sqrt(speed);
      layer.style.scale = String(0.6 + 0.4 * Math.min(1.6, str));
      move(e); x = tx; y = ty; vx = vy = 0; last = performance.now();
      layer.setAttribute('data-on', '');
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { layer.removeAttribute('data-on'); cancelAnimationFrame(raf); raf = 0; };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
      layer.remove();
      el.removeAttribute('data-lv-cur');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:420px;padding:36px;border-radius:20px;background:#14141c;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;text-align:center"><div style="font-weight:600;font-size:18px;margin-bottom:6px">Sweep the pointer around</div><div style="opacity:.65">The arrow trails on a spring and turns to face where you are heading.</div></div>`,
  source: 'Magic UI smooth-cursor (behaviour) — library/scout/effects-scout-v2-2026-11-03.json#steering-cursor',
  credits: [{ name: 'Magic UI smooth-cursor', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'behaviour reference (spring values); no code copied' }],
});
