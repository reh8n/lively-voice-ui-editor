// 3D page fly-through: the page scrolls normally at first, then falls back into a tilted 3D
// floor while you keep scrolling, so its blocks glide past as raised objects; it lands flat again
// near the end. Original code. Technique: one perspective()+rotateX() on the element with
// transform-style: preserve-3d, the transform-origin pinned to the viewport line on every frame
// (so the floor pivots where you're looking), and direct children lifted off the floor with the
// individual `translate`/`rotate` properties so their own `transform` is left alone.
// Works in the window or in the nearest scrolling ancestor.
Lively.component({
  name: 'page-flythrough',
  label: '3D page fly-through',
  category: 'scroll',
  vibe: ['bold', 'techy', 'premium'],
  example: 'add a 3d fly-through as I scroll',
  match: /\b(3[- ]?d (?:page )?fly[- ]?(?:through|thru|over)|fly[- ]?(?:through|thru)s?|fly (?:through|over) (?:the |this |my )?(?:page|site|content)|(?:page|site|it) (?:falls?|tips?|tilts?|drops?) back(?:wards)?(?: into (?:a )?3[- ]?d(?: world| space)?)?|(?:fall|tip|tilt|drop)s? back(?:wards)? into (?:a )?3[- ]?d(?: world| space)?|3[- ]?d (?:scroll(?:ing)? )?(?:world|flight|floor) (?:as|when|while) (?:i |you )?scroll\w*)\b/,
  target: 'self',
  vars: {
    '--lv-fly-tilt': ['<angle>', '56deg'],
    '--lv-fly-depth': ['<length>', '90px'],
    '--lv-fly-perspective': ['<length>', '1100px'],
    '--lv-fly-stand': ['<number>', '0.22'],
    '--lv-fly-k': ['<number>', '0', 'internal'],
    '--lv-fly-oy': ['<length>', '0px', 'internal'],
  },
  css: `
    [data-lv-fx~="page-flythrough"][data-lv-fly-active] {
      --lv-fly-amt: calc(var(--lv-fly-k) * var(--lv-fx-in) * min(1.5, var(--lv-fx-strength)));
      transform-origin: 50% var(--lv-fly-oy);
      transform: perspective(var(--lv-fly-perspective)) rotateX(calc(var(--lv-fly-tilt) * var(--lv-fly-amt))) scale(calc(1 - 0.08 * var(--lv-fly-amt)));
      transform-style: preserve-3d;
      will-change: transform;
    }
    [data-lv-fx~="page-flythrough"][data-lv-fly-active] > * {
      --lv-fly-lift: 1;
      translate: 0 0 calc(var(--lv-fly-depth) * var(--lv-fly-lift) * var(--lv-fly-amt));
      rotate: x calc(var(--lv-fly-tilt) * var(--lv-fly-stand) * var(--lv-fly-lift) * var(--lv-fly-amt) * -1);
      transform-origin: 50% 100%;
    }
    [data-lv-fx~="page-flythrough"][data-lv-fly-active] > :nth-child(3n+2) { --lv-fly-lift: 0.45; }
    [data-lv-fx~="page-flythrough"][data-lv-fly-active] > :nth-child(3n) { --lv-fly-lift: 0.75; }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="page-flythrough"][data-lv-fly-active] { transform: none; }
      [data-lv-fx~="page-flythrough"][data-lv-fly-active] > * { translate: none; rotate: none; }
    }
  `,
  setup(el, ctx) {
    if (ctx.reduced) return () => {};
    // Nearest ancestor that actually scrolls vertically, else the page
    let box = el.parentElement;
    while (box && box !== document.body && box !== document.documentElement) {
      const oy = getComputedStyle(box).overflowY;
      if (/(auto|scroll)/.test(oy) && box.scrollHeight > box.clientHeight) break;
      box = box.parentElement;
    }
    const win = !box || box === document.body || box === document.documentElement;
    const pos = () => (win ? scrollY : box.scrollTop);
    const viewH = () => (win ? innerHeight : box.clientHeight);
    // Keep the lifted blocks from widening the page: clip sideways on the parent (not on el,
    // which would flatten the 3D). On <body> itself the value moves to the viewport, so it doesn't
    // flatten; <html> is never touched.
    const par = el === document.body ? el : el.parentElement;
    const clipPar = par && par !== document.documentElement;
    const prevOx = clipPar ? [par.style.getPropertyValue('overflow-x'), par.style.getPropertyPriority('overflow-x')] : null;
    if (clipPar && getComputedStyle(par).overflowX === 'visible') par.style.overflowX = 'clip';

    let top = 0, height = 1, raf = 0, visible = true, last = NaN, active = false;
    const measure = () => {
      // Layout position without our transform in the way
      const was = el.hasAttribute('data-lv-fly-active');
      if (was) el.removeAttribute('data-lv-fly-active');
      const r = el.getBoundingClientRect();
      const base = win ? 0 : box.getBoundingClientRect().top + box.clientTop;
      top = r.top - base + pos();
      height = r.height || 1;
      if (was) el.setAttribute('data-lv-fly-active', '');
      last = NaN;
    };
    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1))); return t * t * (3 - 2 * t); };
    const tick = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      const s = pos();
      if (s !== last) {
        last = s;
        const vh = viewH(), into = s - top, end = Math.max(0, height - vh);
        // Flat for the first ~quarter screen, fully fallen by ~one screen, flat again at the end
        const k = smooth(vh * 0.2, vh * 1.05, into) * (1 - smooth(end - vh * 0.9, end - vh * 0.05, into));
        if (k > 0.001 !== active) {
          active = !active;
          if (active) el.setAttribute('data-lv-fly-active', ''); else el.removeAttribute('data-lv-fly-active');
        }
        el.style.setProperty('--lv-fly-k', k.toFixed(4));
        el.style.setProperty('--lv-fly-oy', `${(into + vh * 0.62).toFixed(1)}px`);
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick); };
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
      el.removeAttribute('data-lv-fly-active');
      el.style.removeProperty('--lv-fly-k');
      el.style.removeProperty('--lv-fly-oy');
      if (!el.getAttribute('style')) el.removeAttribute('style');
      if (clipPar) {
        if (prevOx[0]) par.style.setProperty('overflow-x', ...prevOx); else par.style.removeProperty('overflow-x');
        if (!par.getAttribute('style')) par.removeAttribute('style');
      }
    };
  },
  demo: `<div style="height:420px;overflow-y:auto;border-radius:12px;background:radial-gradient(120% 60% at 50% 0%,#241a4a,#07070b 70%)">
    <div data-demo-target style="padding:28px 28px 360px;color:#f1f0ff;font:15px/1.5 system-ui,sans-serif">
      <h3 style="margin:0 0 6px;font:800 40px/1.05 system-ui,sans-serif;letter-spacing:-.02em">Scroll me. Then keep going.</h3>
      <p style="margin:0 0 28px;color:#a9a6c8;max-width:440px">The page scrolls like normal, then tips back into a 3D floor and you fly over it.</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:18px">
        <div style="height:110px;border-radius:12px;background:#8b6cff"></div><div style="height:110px;border-radius:12px;background:#2a2550"></div><div style="height:110px;border-radius:12px;background:#ff7ab6"></div>
      </div>
      <div style="height:150px;border-radius:14px;background:linear-gradient(135deg,#1d1b38,#3b2f7a);margin-bottom:18px;padding:20px;font:700 22px system-ui">Feature block</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px"><div style="height:130px;border-radius:12px;background:#22d3ee"></div><div style="height:130px;border-radius:12px;background:#1e1e2e"></div></div>
      <div style="height:160px;border-radius:14px;background:#14141f;border:1px solid #2c2c44;margin-bottom:18px;padding:20px;color:#a9a6c8">Testimonials, pricing, whatever comes next</div>
      <div style="height:120px;border-radius:12px;background:#f5b941;margin-bottom:18px"></div>
      <div style="height:140px;border-radius:14px;background:linear-gradient(135deg,#3b2f7a,#8b6cff);padding:20px;font:700 22px system-ui">Footer lands flat</div>
    </div>
  </div>`,
  source: 'reel: "3D page fly-through" (described in chat, no capture)',
  credits: [],
});
