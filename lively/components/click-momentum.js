// Click momentum: the element's children become loose objects in a box. They drift with their own
// momentum, bounce off the walls and each other, get knocked around by the cursor, and a click blasts
// the nearby ones away and shifts the colour of the one you hit. Original code: a small circle-body
// physics loop (rAF, gated by IntersectionObserver) that writes per-child CSS variables; the
// children move with the individual `translate`/`rotate` properties so their own transform is kept.
Lively.component({
  name: 'click-momentum',
  label: 'Click momentum',
  category: 'cursor',
  vibe: ['playful', 'bold'],
  example: 'let me knock these objects around',
  match: /\b(click momentum|(?:object|shape|item|card)s? (?:with|have|has|get) (?:their own )?(?:momentum|physics)|(?:knock|bump|push|bat|fling|throw) (?:the |these |those |them |it )?(?:\w+ )?(?:around|about)|physics (?:box|playground|objects?|shapes?)|(?:give|add) (?:them |these |it )?(?:momentum|physics)|bouncing objects?)\b/,
  target: 'self',
  vars: {
    '--lv-mom-friction': ['<number>', '0.6'],
    '--lv-mom-kick': ['<number>', '1'],
  },
  css: `
    [data-lv-fx~="click-momentum"] { user-select: none; -webkit-user-select: none; touch-action: none; cursor: grab; }
    [data-lv-fx~="click-momentum"]:active { cursor: grabbing; }
    [data-lv-fx~="click-momentum"] > :not([data-lv-fx-layer]) {
      translate: calc(var(--lv-mom-x, 0px) * var(--lv-fx-in)) calc(var(--lv-mom-y, 0px) * var(--lv-fx-in));
      rotate: calc(var(--lv-mom-r, 0deg) * var(--lv-fx-in));
      -webkit-user-drag: none; will-change: translate, rotate;
    }
    [data-lv-fx~="click-momentum"] > [style*="--lv-mom-hue"] { filter: hue-rotate(var(--lv-mom-hue)) saturate(1.15); transition: filter .35s; }
    [data-lv-fx~="click-momentum"] img { -webkit-user-drag: none; pointer-events: none; }
  `,
  setup(el, ctx) {
    if (ctx.reduced) return () => {};
    const kids = [...el.children].filter((c) => !c.hasAttribute('data-lv-fx-layer') && c.getClientRects().length);
    if (!kids.length) return () => {};
    let W = 0, H = 0, raf = 0, visible = true, last = 0, n = 0;
    let cfg = { fr: 0.6, kick: 1, str: 1 };
    const ptr = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0, inside: false };
    const B = kids.map((k) => ({ k, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, cx: 0, cy: 0, r: 10, hue: 0 }));
    const box = () => el.getBoundingClientRect();
    const measure = () => {
      const r = box(), cs = getComputedStyle(el);
      W = el.clientWidth; H = el.clientHeight;
      const bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0;
      for (const b of B) {
        const kr = b.k.getBoundingClientRect();
        // Home position = layout box minus our current offset
        b.cx = kr.left + kr.width / 2 - r.left - bl - b.x;
        b.cy = kr.top + kr.height / 2 - r.top - bt - b.y;
        b.r = Math.max(6, Math.min(kr.width, kr.height) / 2);
      }
    };
    const readCfg = () => {
      const cs = getComputedStyle(el), g = (p, d) => { const v = parseFloat(cs.getPropertyValue(p)); return Number.isFinite(v) ? v : d; };
      cfg = { fr: g('--lv-mom-friction', 0.6), kick: g('--lv-mom-kick', 1), str: g('--lv-fx-strength', 1) };
    };
    // Everyone starts with a little momentum of their own
    for (const b of B) { const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 90; b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; b.va = (Math.random() - 0.5) * 90; }

    const local = (e) => { const r = box(); return [e.clientX - r.left - el.clientLeft, e.clientY - r.top - el.clientTop]; };
    const onMove = (e) => {
      const [x, y] = local(e), now = performance.now(), dt = Math.max(8, now - ptr.t) / 1000;
      if (ptr.inside) { ptr.vx = (x - ptr.x) / dt; ptr.vy = (y - ptr.y) / dt; }
      Object.assign(ptr, { x, y, t: now, inside: true });
      start();
    };
    const onLeave = () => { ptr.inside = false; ptr.x = ptr.y = -1e4; ptr.vx = ptr.vy = 0; };
    const onDown = (e) => {
      const [x, y] = local(e);
      for (const b of B) {
        const px = b.cx + b.x, py = b.cy + b.y, dx = px - x, dy = py - y, d = Math.hypot(dx, dy) || 1;
        if (d < b.r) { b.hue = (b.hue + 70) % 360; b.k.style.setProperty('--lv-mom-hue', `${b.hue}deg`); }
        const reach = 170 * cfg.str;
        if (d < reach + b.r) {
          const f = (1 - d / (reach + b.r)) * 900 * cfg.kick * cfg.str;
          b.vx += (dx / d) * f; b.vy += (dy / d) * f - 120 * cfg.kick; b.va += (Math.random() - 0.5) * 600;
        }
      }
      start();
    };

    const step = (dt) => {
      const drag = Math.pow(0.15 + 0.84 * (1 - Math.min(1, cfg.fr)), dt) ; // per-second velocity kept
      let energy = 0;
      for (const b of B) {
        // Cursor shoves whatever it passes through
        if (ptr.inside) {
          const px = b.cx + b.x, py = b.cy + b.y, dx = px - ptr.x, dy = py - ptr.y, d = Math.hypot(dx, dy) || 1, reach = b.r + 24;
          if (d < reach) {
            const push = (reach - d) * 40 * cfg.str;
            b.vx += (dx / d) * push * dt * 60 + ptr.vx * 0.12; b.vy += (dy / d) * push * dt * 60 + ptr.vy * 0.12;
            b.va += (ptr.vx * dy - ptr.vy * dx) / (d * 40);
          }
        }
        b.vx *= drag; b.vy *= drag; b.va *= drag;
        // Keep a gentle drift so the box never goes completely still
        const sp = Math.hypot(b.vx, b.vy);
        if (sp < 24) { const a = Math.random() * Math.PI * 2; b.vx += Math.cos(a) * 30 * dt; b.vy += Math.sin(a) * 30 * dt; }
        b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        // Walls
        const px = b.cx + b.x, py = b.cy + b.y;
        if (px - b.r < 0) { b.x += b.r - px; b.vx = Math.abs(b.vx) * 0.82; }
        if (px + b.r > W) { b.x -= px + b.r - W; b.vx = -Math.abs(b.vx) * 0.82; }
        if (py - b.r < 0) { b.y += b.r - py; b.vy = Math.abs(b.vy) * 0.82; }
        if (py + b.r > H) { b.y -= py + b.r - H; b.vy = -Math.abs(b.vy) * 0.82; }
        energy += sp;
      }
      // Body-body: push apart and swap the velocity along the contact normal (equal masses)
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const a = B[i], b = B[j];
        const dx = b.cx + b.x - (a.cx + a.x), dy = b.cy + b.y - (a.cy + a.y), d = Math.hypot(dx, dy) || 0.01, min = a.r + b.r;
        if (d >= min) continue;
        const nx = dx / d, ny = dy / d, o = (min - d) / 2;
        a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rel < 0) {
          const imp = -rel * 0.9;
          a.vx -= nx * imp; a.vy -= ny * imp; b.vx += nx * imp; b.vy += ny * imp;
          const spin = ((b.vx - a.vx) * -ny + (b.vy - a.vy) * nx) * 0.15;
          a.va -= spin; b.va += spin;
        }
      }
      return energy;
    };
    const tick = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
      last = now;
      if (n++ % 20 === 0) readCfg();
      step(dt);
      for (const b of B) {
        b.k.style.setProperty('--lv-mom-x', `${b.x.toFixed(1)}px`);
        b.k.style.setProperty('--lv-mom-y', `${b.y.toFixed(1)}px`);
        b.k.style.setProperty('--lv-mom-r', `${(b.a % 360).toFixed(1)}deg`);
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
    const prevKidStyle = kids.map((k) => k.getAttribute('style'));
    measure(); readCfg();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(el);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointerdown', onDown);
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointerdown', onDown);
      document.removeEventListener('visibilitychange', start);
      kids.forEach((k, i) => { if (prevKidStyle[i] == null) k.removeAttribute('style'); else k.setAttribute('style', prevKidStyle[i]); });
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="position:relative;width:360px;height:360px;margin:0 auto;border-radius:18px;background:#101018;border:1px solid #2a2a3e;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:8px;padding:70px">
    <span style="width:54px;height:54px;border-radius:50%;background:#8b6cff"></span>
    <img src="/lively/components/media/fox.jpg" alt="" style="width:62px;height:62px;border-radius:50%;object-fit:cover">
    <span style="width:46px;height:46px;border-radius:12px;background:#ff7ab6"></span>
    <img src="/lively/components/media/strawberries.jpg" alt="" style="width:52px;height:52px;border-radius:14px;object-fit:cover">
    <span style="width:40px;height:40px;border-radius:50%;background:#22d3ee"></span>
    <img src="/lively/components/media/aurora.jpg" alt="" style="width:58px;height:58px;border-radius:50%;object-fit:cover">
    <span style="width:50px;height:50px;border-radius:10px;background:#f5b941"></span>
    <img src="/lively/components/media/puppy.jpg" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover">
    <span style="width:36px;height:36px;border-radius:50%;background:#34d399"></span>
    <img src="/lively/components/media/jellyfish.jpg" alt="" style="width:48px;height:48px;border-radius:12px;object-fit:cover">
  </div>`,
  source: 'reel: "Object-click momentum" (described in chat, no capture)',
  credits: [],
});
