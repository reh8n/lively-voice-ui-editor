// 3D page fly-through: the page scrolls normally at first, then tips back into a 3D world laid out
// on a glowing grid floor, and you fly over it: blocks out on the horizon stand up like billboards and
// lie down flat as you fly over them; the camera banks into fast scrolls. It lands flat
// again near the end. Original code. Technique: one perspective()+rotateX() on the element with
// transform-style: preserve-3d and its origin pinned to the viewport line on every frame (so the floor
// pivots where you're looking); each direct child gets its own --lv-fly-s (how far ahead of you it
// is) and moves with the individual `translate`/`rotate` properties, so its own `transform` is kept.
// A grid layer sits under the content. Works in the window or in the nearest scrolling ancestor.
Lively.component({
  name: 'page-flythrough',
  label: '3D page fly-through',
  category: 'scroll',
  vibe: ['bold', 'techy', 'premium'],
  example: 'add a 3d fly-through as I scroll',
  match: /\b(3[- ]?d (?:page )?fly[- ]?(?:through|thru|over)|fly[- ]?(?:through|thru)s?|fly (?:through|over) (?:the |this |my )?(?:page|site|content)|(?:page|site|it) (?:falls?|tips?|tilts?|drops?) back(?:wards)?(?: into (?:a )?3[- ]?d(?: world| space)?)?|(?:fall|tip|tilt|drop)s? back(?:wards)? into (?:a )?3[- ]?d(?: world| space)?|3[- ]?d (?:scroll(?:ing)? )?(?:world|flight|floor) (?:as|when|while) (?:i |you )?scroll\w*)\b/,
  target: 'self',
  vars: {
    '--lv-fly-tilt': ['<angle>', '62deg'],
    '--lv-fly-depth': ['<length>', '120px'],
    '--lv-fly-perspective': ['<length>', '900px'],
    '--lv-fly-grid': ['<number>', '1'],
    '--lv-fly-k': ['<number>', '0', 'internal'],
    '--lv-fly-oy': ['<length>', '0px', 'internal'],
    '--lv-fly-bank': ['<angle>', '0deg', 'internal'],
    '--lv-fly-s': ['<number>', '0', 'internal'],
  },
  css: `
    [data-lv-fx~="page-flythrough"][data-lv-fly-active] {
      --lv-fly-amt: calc(var(--lv-fly-k) * var(--lv-fx-in) * min(1.5, var(--lv-fx-strength)));
      transform-origin: 50% var(--lv-fly-oy);
      transform: perspective(var(--lv-fly-perspective)) rotateX(calc(var(--lv-fly-tilt) * var(--lv-fly-amt))) rotateZ(calc(var(--lv-fly-bank) * var(--lv-fly-amt))) scale(calc(1 - 0.1 * var(--lv-fly-amt)));
      transform-style: preserve-3d;
      will-change: transform;
    }
    [data-lv-fx~="page-flythrough"][data-lv-fly-active] > :not([data-lv-fx-layer]) {
      /* s: 1 far away (standing up like a billboard), 0 under you (flat on the floor) */
      --lv-fly-up: clamp(0, var(--lv-fly-s), 1);
      translate: 0 0 calc(var(--lv-fly-depth) * (0.2 + var(--lv-fly-up) * 0.8) * var(--lv-fly-amt));
      rotate: x calc(var(--lv-fly-tilt) * var(--lv-fly-up) * var(--lv-fly-amt) * -0.62);
      transform-origin: 50% 100%;
    }
    [data-lv-fx~="page-flythrough"] > [data-lv-fx-layer="page-flythrough"] {
      position: absolute; inset: 0 -60%; pointer-events: none; z-index: -1;
      opacity: calc(var(--lv-fly-amt, 0) * var(--lv-fly-grid) * 0.9);
      background:
        radial-gradient(60% 18% at 50% var(--lv-fly-oy-pc, 50%), color-mix(in srgb, var(--lv-fx-color) 45%, transparent), transparent 70%),
        repeating-linear-gradient(90deg, color-mix(in srgb, var(--lv-fx-color) 55%, transparent) 0 1px, transparent 1px 64px),
        repeating-linear-gradient(0deg, color-mix(in srgb, var(--lv-fx-color) 55%, transparent) 0 1px, transparent 1px 64px);
      -webkit-mask: radial-gradient(50% 30% at 50% var(--lv-fly-oy-pc, 50%), #000 30%, transparent 100%);
      mask: radial-gradient(50% 30% at 50% var(--lv-fly-oy-pc, 50%), #000 30%, transparent 100%);
      transform: translateZ(-2px);
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="page-flythrough"][data-lv-fly-active] { transform: none; }
      [data-lv-fx~="page-flythrough"][data-lv-fly-active] > * { translate: none; rotate: none; }
    }
  `,
  setup(el, ctx) {
    if (ctx.reduced) return () => {};
    let box = el.parentElement;
    while (box && box !== document.body && box !== document.documentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) break;
      box = box.parentElement;
    }
    const win = !box || box === document.body || box === document.documentElement;
    const pos = () => (win ? scrollY : box.scrollTop);
    const viewH = () => (win ? innerHeight : box.clientHeight);
    // Keep the lifted blocks from widening the page: clip sideways on the parent (not on el, which
    // would flatten the 3D). On <body> the value moves to the viewport; <html> is never touched.
    const par = el === document.body ? el : el.parentElement;
    const clipPar = par && par !== document.documentElement;
    const prevOx = clipPar ? [par.style.getPropertyValue('overflow-x'), par.style.getPropertyPriority('overflow-x')] : null;
    if (clipPar && getComputedStyle(par).overflowX === 'visible') par.style.overflowX = 'clip';
    const prevPos = el.style.position;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const grid = document.createElement('span');
    grid.setAttribute('data-lv-fx-layer', 'page-flythrough');
    grid.setAttribute('aria-hidden', 'true');
    el.prepend(grid);
    const kids = [...el.children].filter((k) => k !== grid);
    const prevKid = kids.map((k) => k.getAttribute('style'));

    let top = 0, height = 1, raf = 0, visible = true, last = NaN, active = false, vel = 0, bank = 0, lastT = 0;
    let spots = [];
    const measure = () => {
      const was = el.hasAttribute('data-lv-fly-active');
      if (was) el.removeAttribute('data-lv-fly-active');
      const r = el.getBoundingClientRect();
      const base = win ? 0 : box.getBoundingClientRect().top + box.clientTop;
      top = r.top - base + pos();
      height = r.height || 1;
      spots = kids.map((k) => { const kr = k.getBoundingClientRect(); return kr.top - r.top + kr.height; }); // each block's bottom edge
      if (was) el.setAttribute('data-lv-fly-active', '');
      last = NaN;
    };
    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1))); return t * t * (3 - 2 * t); };
    const tick = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const s = pos(), dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0.016);
      lastT = now;
      // Camera banks into fast scrolls and eases back
      const v = Number.isNaN(last) ? 0 : (s - last) / Math.max(dt, 0.001);
      vel += (v - vel) * Math.min(1, dt * 6);
      const want = Math.max(-7, Math.min(7, vel * 0.004));
      bank += (want - bank) * Math.min(1, dt * 4);
      if (s !== last || Math.abs(bank) > 0.01) {
        last = s;
        const vh = viewH(), into = s - top, end = Math.max(0, height - vh);
        // Flat for the first fifth of a screen, fully fallen by about one screen, flat again at the end
        const k = smooth(vh * 0.2, vh * 1.05, into) * (1 - smooth(end - vh * 0.9, end - vh * 0.05, into));
        if (k > 0.001 !== active) {
          active = !active;
          if (active) el.setAttribute('data-lv-fly-active', ''); else el.removeAttribute('data-lv-fly-active');
        }
        const focus = into + vh * 0.62;
        el.style.setProperty('--lv-fly-k', k.toFixed(4));
        el.style.setProperty('--lv-fly-oy', `${focus.toFixed(1)}px`);
        el.style.setProperty('--lv-fly-oy-pc', `${((focus / height) * 100).toFixed(2)}%`);
        el.style.setProperty('--lv-fly-bank', `${bank.toFixed(2)}deg`);
        if (active) kids.forEach((kid, i) => {
          // How far up the floor (away from you) this block sits, in screens: far ones stand up like
          // billboards on the horizon, the ones you're over lie flat
          const far = (focus - spots[i]) / vh;
          const sv = smooth(0.05, 0.75, far);
          kid.style.setProperty('--lv-fly-s', sv.toFixed(3));
        });
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible && !document.hidden) { lastT = 0; raf = requestAnimationFrame(tick); } };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (!win) ro.observe(box);
    addEventListener('resize', measure);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(el);
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', start);
      grid.remove();
      el.removeAttribute('data-lv-fly-active');
      for (const p of ['--lv-fly-k', '--lv-fly-oy', '--lv-fly-oy-pc', '--lv-fly-bank']) el.style.removeProperty(p);
      el.style.position = prevPos;
      if (!el.getAttribute('style')) el.removeAttribute('style');
      kids.forEach((k, i) => { if (prevKid[i] == null) k.removeAttribute('style'); else k.setAttribute('style', prevKid[i]); });
      if (clipPar) {
        if (prevOx[0]) par.style.setProperty('overflow-x', ...prevOx); else par.style.removeProperty('overflow-x');
        if (!par.getAttribute('style')) par.removeAttribute('style');
      }
    };
  },
  demo: `<div style="height:440px;overflow-y:auto;border-radius:12px;background:radial-gradient(120% 60% at 50% 0%,#241a4a,#07070b 70%)">
    <div data-demo-target style="padding:28px 28px 240px;color:#f1f0ff;font:15px/1.5 system-ui,sans-serif">
      <h3 style="margin:0 0 6px;font:800 40px/1.05 system-ui,sans-serif;letter-spacing:-.02em">Scroll me. Then keep going.</h3>
      <p style="margin:0 0 28px;color:#a9a6c8;max-width:440px">The page scrolls like normal, then tips back into a 3D world and you fly over it.</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:22px"><img src="/lively/components/media/fjord.jpg" alt="" style="display:block;width:100%;height:110px;object-fit:cover;border-radius:12px"><img src="/lively/components/media/aurora.jpg" alt="" style="display:block;width:100%;height:110px;object-fit:cover;border-radius:12px"><img src="/lively/components/media/canyon.jpg" alt="" style="display:block;width:100%;height:110px;object-fit:cover;border-radius:12px"></div>
      <div style="position:relative;margin-bottom:22px"><img src="/lively/components/media/castle.jpg" alt="" style="display:block;width:100%;height:170px;object-fit:cover;border-radius:14px"><b style="position:absolute;left:20px;bottom:16px;font:700 22px system-ui;text-shadow:0 2px 12px #000">Feature block</b></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:22px"><img src="/lively/components/media/jellyfish.jpg" alt="" style="display:block;width:100%;height:130px;object-fit:cover;border-radius:12px"><img src="/lively/components/media/waves.jpg" alt="" style="display:block;width:100%;height:130px;object-fit:cover;border-radius:12px"></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:22px"><img src="/lively/components/media/fox.jpg" alt="" style="display:block;width:100%;height:120px;object-fit:cover;border-radius:12px"><img src="/lively/components/media/bear.jpg" alt="" style="display:block;width:100%;height:120px;object-fit:cover;border-radius:12px"><img src="/lively/components/media/lion.jpg" alt="" style="display:block;width:100%;height:120px;object-fit:cover;border-radius:12px"></div>
      <div style="position:relative;margin-bottom:22px"><img src="/lively/components/media/ridge.jpg" alt="" style="display:block;width:100%;height:160px;object-fit:cover;border-radius:14px"><b style="position:absolute;left:20px;bottom:16px;font:700 22px system-ui;text-shadow:0 2px 12px #000">Keep flying</b></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:22px"><img src="/lively/components/media/coast.jpg" alt="" style="display:block;width:100%;height:120px;object-fit:cover;border-radius:12px"><img src="/lively/components/media/forest-falls.jpg" alt="" style="display:block;width:100%;height:120px;object-fit:cover;border-radius:12px"><img src="/lively/components/media/storm.jpg" alt="" style="display:block;width:100%;height:120px;object-fit:cover;border-radius:12px"></div>
      <div style="position:relative"><img src="/lively/components/media/valley.jpg" alt="" style="display:block;width:100%;height:150px;object-fit:cover;border-radius:14px"><b style="position:absolute;left:20px;bottom:16px;font:700 22px system-ui;text-shadow:0 2px 12px #000">Footer lands flat</b></div>
    </div>
  </div>`,
  source: 'reel: "3D page fly-through" (described in chat, no capture)',
  credits: [],
});
