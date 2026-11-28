// Click momentum: the element's children become real rigid bodies floating in a box. Each drifts with
// its own momentum, they collide and spin off each other and the walls, you can grab one and fling
// it, and clicking empty space sends out a shockwave that blasts the nearby ones away. Original code
// on top of matter.js (rigid-body physics, loaded on demand from lively/vendor/ or its CDN). The
// children keep their content: they move with the individual `translate`/`rotate` properties fed by
// per-child CSS variables, so their own transform is left alone. Round children become circles,
// the rest rounded rectangles of their real size.
(() => {
  const SRC = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  const URLS = [SRC && new URL('../vendor/matter.min.js', SRC).href, 'https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js'].filter(Boolean);
  const loadMatter = () => (globalThis.__lvMatter ||= new Promise((res, rej) => {
    if (globalThis.Matter) return res(globalThis.Matter);
    const next = (i) => {
      if (i >= URLS.length) return rej(new Error('matter.js unavailable'));
      const s = document.createElement('script');
      s.src = URLS[i]; s.async = true;
      s.onload = () => { s.remove(); res(globalThis.Matter); };
      s.onerror = () => { s.remove(); next(i + 1); };
      document.head.append(s);
    };
    next(0);
  }));

  Lively.component({
    name: 'click-momentum',
    label: 'Click momentum',
    category: 'cursor',
    vibe: ['playful', 'bold'],
    example: 'let me knock these objects around',
    match: /\b(click momentum|(?:object|shape|item|card)s? (?:with|have|has|get) (?:their own )?(?:momentum|physics)|(?:knock|bump|push|bat|fling|throw) (?:the |these |those |them |it )?(?:\w+ )?(?:around|about)|physics (?:box|playground|objects?|shapes?)|(?:give|add) (?:them |these |it )?(?:momentum|physics)|bouncing objects?|zero[- ]?g(?:ravity)?)\b/,
    target: 'self',
    vars: {
      '--lv-mom-drift': ['<number>', '1'],
      '--lv-mom-kick': ['<number>', '1'],
      '--lv-mom-gravity': ['<number>', '0'],
    },
    css: `
      [data-lv-fx~="click-momentum"] { user-select: none; -webkit-user-select: none; touch-action: none; cursor: crosshair; }
      [data-lv-fx~="click-momentum"] > :not([data-lv-fx-layer]) {
        translate: calc(var(--lv-mom-x, 0px) * var(--lv-fx-in)) calc(var(--lv-mom-y, 0px) * var(--lv-fx-in));
        rotate: calc(var(--lv-mom-r, 0deg) * var(--lv-fx-in));
        -webkit-user-drag: none; will-change: translate, rotate; cursor: grab;
      }
      [data-lv-fx~="click-momentum"] > [data-lv-mom-held] { cursor: grabbing; z-index: 2; }
      [data-lv-fx~="click-momentum"] > [data-lv-mom-hit] { filter: drop-shadow(0 0 14px var(--lv-fx-color)) brightness(1.15); transition: filter .1s; }
      [data-lv-fx~="click-momentum"] img { -webkit-user-drag: none; pointer-events: none; }
      [data-lv-fx~="click-momentum"] > [data-lv-fx-layer="click-momentum"] {
        position: absolute; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-radius: 50%; pointer-events: none;
        border: 2px solid var(--lv-fx-color); box-shadow: 0 0 24px var(--lv-fx-color), inset 0 0 12px var(--lv-fx-color);
      }
      @media (prefers-reduced-motion: reduce) { [data-lv-fx~="click-momentum"] > :not([data-lv-fx-layer]) { translate: none; rotate: none; } }
    `,
    setup(el, ctx) {
      if (ctx.reduced) return () => {};
      const kids = [...el.children].filter((c) => !c.hasAttribute('data-lv-fx-layer') && c.getClientRects().length);
      if (!kids.length) return () => {};
      const prevKid = kids.map((k) => k.getAttribute('style'));
      const prevPos = el.style.position;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      let dead = false, stop = () => {};
      const num = (p, d) => { const v = parseFloat(getComputedStyle(el).getPropertyValue(p)); return Number.isFinite(v) ? v : d; };

      loadMatter().then((M) => {
        if (dead) return;
        const { Engine, Bodies, Body, Composite, Constraint, Query, Vector } = M;
        const engine = Engine.create({ enableSleeping: false });
        engine.gravity.y = 0;
        let W = 0, H = 0, walls = [], raf = 0, visible = true, last = 0, n = 0, cfg = { drift: 1, kick: 1, grav: 0, str: 1 };
        // One body per child, at its layout position; home = where layout put it
        const B = kids.map((k) => {
          const r = k.getBoundingClientRect(), er = el.getBoundingClientRect(), cs = getComputedStyle(k);
          const cx = r.left + r.width / 2 - er.left - el.clientLeft, cy = r.top + r.height / 2 - er.top - el.clientTop;
          const rad = parseFloat(cs.borderTopLeftRadius) || 0, round = rad >= Math.min(r.width, r.height) / 2 - 1 && Math.abs(r.width - r.height) < 2;
          const opts = { restitution: 0.92, friction: 0.02, frictionAir: 0.004, frictionStatic: 0, density: 0.001 * (1 + (r.width * r.height) / 6000) };
          const body = round ? Bodies.circle(cx, cy, r.width / 2, opts) : Bodies.rectangle(cx, cy, r.width, r.height, { ...opts, chamfer: { radius: Math.min(rad, Math.min(r.width, r.height) / 2 - 0.5) } });
          const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 1.6;
          Body.setVelocity(body, { x: Math.cos(a) * sp, y: Math.sin(a) * sp });
          Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.04);
          return { k, body, hx: cx, hy: cy };
        });
        Composite.add(engine.world, B.map((b) => b.body));
        const buildWalls = () => {
          Composite.remove(engine.world, walls);
          W = el.clientWidth; H = el.clientHeight;
          const t = 400, o = { isStatic: true, restitution: 1, friction: 0 };
          walls = [Bodies.rectangle(W / 2, -t / 2, W + 2 * t, t, o), Bodies.rectangle(W / 2, H + t / 2, W + 2 * t, t, o), Bodies.rectangle(-t / 2, H / 2, t, H + 2 * t, o), Bodies.rectangle(W + t / 2, H / 2, t, H + 2 * t, o)];
          Composite.add(engine.world, walls);
          for (const b of B) Body.setPosition(b.body, { x: Math.min(W - 4, Math.max(4, b.body.position.x)), y: Math.min(H - 4, Math.max(4, b.body.position.y)) });
        };
        buildWalls();

        const local = (e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left - el.clientLeft, y: e.clientY - r.top - el.clientTop }; };
        let grab = null;
        const flash = (b) => { b.k.setAttribute('data-lv-mom-hit', ''); clearTimeout(b.t); b.t = setTimeout(() => b.k.removeAttribute('data-lv-mom-hit'), 220); };
        const shock = (p) => {
          const ring = document.createElement('span');
          ring.setAttribute('data-lv-fx-layer', 'click-momentum'); ring.setAttribute('aria-hidden', 'true');
          Object.assign(ring.style, { left: `${p.x}px`, top: `${p.y}px` });
          el.append(ring);
          ring.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(9)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => ring.remove();
          const reach = Math.max(W, H) * 0.6 * cfg.str;
          for (const b of B) {
            const d = Vector.sub(b.body.position, p), L = Vector.magnitude(d) || 1;
            if (L > reach) continue;
            const f = (1 - L / reach) ** 1.5 * 22 * cfg.kick * cfg.str;
            Body.setVelocity(b.body, Vector.add(b.body.velocity, Vector.mult(d, f / L)));
            Body.setAngularVelocity(b.body, b.body.angularVelocity + (Math.random() - 0.5) * 0.4 * (1 - L / reach));
            if (L < reach * 0.5) flash(b);
          }
        };
        const onDown = (e) => {
          const p = local(e), hit = Query.point(B.map((b) => b.body), p)[0];
          if (!hit) return shock(p);
          const b = B.find((x) => x.body === hit);
          // Hold it by the point you grabbed: a stiff spring to the cursor, so letting go flings it
          grab = { b, c: Constraint.create({ pointA: p, bodyB: hit, pointB: Vector.rotate(Vector.sub(p, hit.position), -hit.angle), stiffness: 0.12, damping: 0.08, length: 0 }) };
          Composite.add(engine.world, grab.c);
          b.k.setAttribute('data-lv-mom-held', ''); flash(b);
          el.setPointerCapture?.(e.pointerId);
          wake();
        };
        const onMove = (e) => { if (grab) grab.c.pointA = local(e); };
        const onUp = () => { if (!grab) return; Composite.remove(engine.world, grab.c); grab.b.k.removeAttribute('data-lv-mom-held'); grab = null; };
        const readCfg = () => { cfg = { drift: num('--lv-mom-drift', 1), kick: num('--lv-mom-kick', 1), grav: num('--lv-mom-gravity', 0), str: Math.min(2.5, num('--lv-fx-strength', 1)) }; engine.gravity.y = cfg.grav; };

        const tick = (now) => {
          raf = 0;
          if (!visible || document.hidden) return;
          const dt = Math.min(1000 / 30, last ? now - last : 1000 / 60); last = now;
          if (n++ % 30 === 0) readCfg();
          // Everyone keeps a little momentum of their own, so the box never settles
          for (const b of B) {
            if (grab && grab.b === b) continue;
            const s = Vector.magnitude(b.body.velocity), min = 0.6 * cfg.drift;
            if (s < min && cfg.grav === 0) { const a = Math.random() * Math.PI * 2; Body.setVelocity(b.body, Vector.add(b.body.velocity, { x: Math.cos(a) * 0.05, y: Math.sin(a) * 0.05 })); }
            if (s > 40) Body.setVelocity(b.body, Vector.mult(b.body.velocity, 40 / s));
          }
          Engine.update(engine, dt / 2); Engine.update(engine, dt / 2);
          for (const b of B) {
            const p = b.body.position;
            b.k.style.setProperty('--lv-mom-x', `${(p.x - b.hx).toFixed(1)}px`);
            b.k.style.setProperty('--lv-mom-y', `${(p.y - b.hy).toFixed(1)}px`);
            b.k.style.setProperty('--lv-mom-r', `${((b.body.angle * 180) / Math.PI).toFixed(1)}deg`);
          }
          raf = requestAnimationFrame(tick);
        };
        const wake = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
        const ro = new ResizeObserver(() => { if (el.clientWidth !== W || el.clientHeight !== H) buildWalls(); });
        ro.observe(el);
        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(raf); raf = 0; } });
        io.observe(el);
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);
        el.addEventListener('pointercancel', onUp);
        document.addEventListener('visibilitychange', wake);
        readCfg(); wake();
        stop = () => {
          cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
          el.removeEventListener('pointerdown', onDown);
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp);
          el.removeEventListener('pointercancel', onUp);
          document.removeEventListener('visibilitychange', wake);
          for (const b of B) clearTimeout(b.t);
          Engine.clear(engine);
        };
      }).catch(() => {});
      return () => {
        dead = true; stop();
        for (const r of el.querySelectorAll(':scope > [data-lv-fx-layer="click-momentum"]')) r.remove();
        kids.forEach((k, i) => { k.removeAttribute('data-lv-mom-held'); k.removeAttribute('data-lv-mom-hit'); if (prevKid[i] == null) k.removeAttribute('style'); else k.setAttribute('style', prevKid[i]); });
        el.style.position = prevPos;
        if (!el.getAttribute('style')) el.removeAttribute('style');
      };
    },
    demo: `<div data-demo-target style="position:relative;width:400px;height:400px;margin:0 auto;border-radius:20px;background:radial-gradient(90% 90% at 50% 40%,#17142a,#09090f);border:1px solid #2a2a3e;box-shadow:inset 0 0 60px rgba(139,108,255,.12);display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:10px;padding:56px;box-sizing:border-box">
      <img src="/lively/components/media/fox.jpg" alt="" style="width:74px;height:74px;border-radius:50%;object-fit:cover;box-shadow:0 8px 24px #0008">
      <span style="width:58px;height:58px;border-radius:16px;background:linear-gradient(135deg,#8b6cff,#5b3df5);box-shadow:0 8px 24px #0008"></span>
      <img src="/lively/components/media/strawberries.jpg" alt="" style="width:88px;height:60px;border-radius:14px;object-fit:cover;box-shadow:0 8px 24px #0008">
      <span style="width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#a5f3fc,#0891b2);box-shadow:0 8px 24px #0008"></span>
      <img src="/lively/components/media/aurora.jpg" alt="" style="width:66px;height:66px;border-radius:50%;object-fit:cover;box-shadow:0 8px 24px #0008">
      <b style="padding:10px 16px;border-radius:999px;background:#f5f3ff;color:#1a1530;font:800 15px system-ui">momentum</b>
      <img src="/lively/components/media/puppy.jpg" alt="" style="width:62px;height:62px;border-radius:18px;object-fit:cover;box-shadow:0 8px 24px #0008">
      <span style="width:52px;height:52px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fde68a,#f59e0b);box-shadow:0 8px 24px #0008"></span>
      <img src="/lively/components/media/jellyfish.jpg" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover;box-shadow:0 8px 24px #0008">
      <span style="width:70px;height:40px;border-radius:12px;background:linear-gradient(135deg,#ff7ab6,#e11d74);box-shadow:0 8px 24px #0008"></span>
      <img src="/lively/components/media/coffee.jpg" alt="" style="width:60px;height:60px;border-radius:14px;object-fit:cover;box-shadow:0 8px 24px #0008">
      <span style="width:40px;height:40px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bbf7d0,#16a34a);box-shadow:0 8px 24px #0008"></span>
    </div>`,
    source: 'reel: "Object-click momentum" (described in chat, no capture)',
    credits: [{ name: 'matter.js', url: 'https://github.com/liabru/matter-js', license: 'MIT', use: 'rigid-body physics (loaded as a library, not copied)' }],
  });
})();
