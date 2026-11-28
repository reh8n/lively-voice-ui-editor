// Genie scroll: content is sucked into a point at the top of the view as it scrolls away and pours
// back out of a point at the bottom as it arrives, like the macOS Genie minimise; the funnel opens
// wider the faster you scroll. Original code. Technique: a real mesh warp in plain DOM. While a child
// is inside a funnel zone it is hidden and drawn by a stack of thin horizontal strips, each strip a
// clipped clone of the child moved and scaled on its own (translate + scale), so photos, text and
// anything else bend smoothly. Strips are only built for children touching a zone.
Lively.component({
  name: 'genie-scroll',
  label: 'Genie scroll',
  category: 'scroll',
  vibe: ['playful', 'bold'],
  example: 'add a genie pinch when I scroll',
  match: /\b(genie(?: effect| scroll\w*| pinch\w*)?|(?:cards?|items?|tiles?|it|them) (?:pinch|squeeze|suck)\w* (?:in )?(?:like a genie|when|as|while) ?(?:i |you )?(?:scroll\w*)?|pinch(?:es|ing)? (?:on|when|as|while) (?:i |you )?scroll\w*|mac(?:os)? minimi[sz]e (?:effect|animation)|suck(?:ed)? (?:in)?to a point)\b/,
  target: 'self',
  vars: {
    '--lv-genie-zone': ['<number>', '0.24'],
    '--lv-genie-dock': ['<number>', '0.06'],
    '--lv-genie-auto': ['<number>', '0'],
  },
  css: `
    [data-lv-fx~="genie-scroll"] > [data-lv-genie-warped] { visibility: hidden; }
    [data-lv-fx~="genie-scroll"] > [data-lv-fx-layer="genie-scroll"] { position: absolute; left: 0; top: 0; width: 0; height: 0; pointer-events: none; z-index: 1; }
    [data-lv-fx~="genie-scroll"] [data-lv-genie-strip] { position: absolute; overflow: hidden; transform-origin: 50% 0; will-change: transform; }
    [data-lv-fx~="genie-scroll"] [data-lv-genie-strip] > * { position: absolute; left: 0; margin: 0 !important; translate: none !important; }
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
    const view = () => { if (win) return { top: 0, bottom: innerHeight }; const r = box.getBoundingClientRect(); return { top: r.top + box.clientTop, bottom: r.top + box.clientTop + box.clientHeight }; };
    const prevPos = el.style.position;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const layer = document.createElement('div');
    layer.setAttribute('data-lv-fx-layer', 'genie-scroll');
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    el.append(layer);
    const kids = () => [...el.children].filter((k) => k !== layer && k.getClientRects().length);
    const warp = new Map(); // child -> { wrap, strips: [{ s, h }] , w, h }

    const build = (k, r) => {
      const wrap = document.createElement('div');
      const N = Math.max(8, Math.min(64, Math.ceil(r.height / 6))), sh = r.height / N, strips = [];
      const tpl = k.cloneNode(true);
      tpl.removeAttribute('id');
      for (const x of tpl.querySelectorAll('[id]')) x.removeAttribute('id');
      tpl.removeAttribute('data-lv-genie-warped');
      Object.assign(tpl.style, { width: `${r.width}px`, height: `${r.height}px`, boxSizing: 'border-box' });
      for (let i = 0; i < N; i++) {
        const s = document.createElement('div');
        s.setAttribute('data-lv-genie-strip', '');
        Object.assign(s.style, { left: '0px', top: `${i * sh}px`, width: `${r.width}px`, height: `${sh + 2}px` });
        const c = i ? tpl.cloneNode(true) : tpl;
        c.style.top = `${-i * sh}px`;
        s.append(c); wrap.append(s); strips.push(s);
      }
      layer.append(wrap);
      k.setAttribute('data-lv-genie-warped', '');
      const o = { wrap, strips, sh, w: r.width, h: r.height };
      warp.set(k, o);
      return o;
    };
    const unbuild = (k) => { const o = warp.get(k); if (!o) return; o.wrap.remove(); k.removeAttribute('data-lv-genie-warped'); warp.delete(k); };

    const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
    let raf = 0, visible = true, last = 0, lastY = pos(), vel = 0, t = 0, n = 0, userAt = -1e9, cfg = { zone: 0.24, dock: 0.06, auto: 0, str: 1, inn: 1 };
    const readCfg = () => {
      const cs = getComputedStyle(el), g = (q, d) => { const v = parseFloat(cs.getPropertyValue(q)); return Number.isFinite(v) ? v : d; };
      cfg = { zone: g('--lv-genie-zone', 0.24), dock: g('--lv-genie-dock', 0.06), auto: g('--lv-genie-auto', 0), str: Math.min(2, g('--lv-fx-strength', 1)), inn: g('--lv-fx-in', 1) };
    };
    const tick = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
      if (n++ % 20 === 0) readCfg();
      // Demo mode: drift the scroll box up and down until someone scrolls it themselves
      if (cfg.auto > 0 && !win && now - userAt > 3000) { t += dt; box.scrollTop = ((1 - Math.cos(t * 0.55)) / 2) * (box.scrollHeight - box.clientHeight); }
      const y = pos(); vel += ((y - lastY) / Math.max(dt, 0.001) - vel) * Math.min(1, dt * 8); lastY = y;
      const v = view(), vh = v.bottom - v.top, er = el.getBoundingClientRect();
      const amt = cfg.inn * Math.min(1.5, cfg.str);
      const Z = vh * cfg.zone * (1 + Math.min(1.1, Math.abs(vel) / 1600)) * Math.max(0.05, amt), dockX = er.left + er.width / 2;
      // Funnel: d is the distance from the view edge in zones (0 at the edge); f squeezes rows together
      // near the edge and w narrows them toward the dock with an S-curve
      const f = (d) => (d <= 0 ? 0 : d >= 1 ? d : Math.pow(d, 1.7));
      const w = (d) => cfg.dock + (1 - cfg.dock) * Math.pow(ease(Math.min(1, Math.max(0, d))), 0.9);
      const rects = kids().map((k) => [k, k.getBoundingClientRect()]);
      for (const [k, r0] of rects) {
        const o0 = warp.get(k);
        const r = o0 ? { left: r0.left, top: r0.top, width: o0.w, height: o0.h } : r0;
        const near = amt > 0.02 && (r.top < v.top + Z || r.top + r.height > v.bottom - Z) && r.top + r.height > v.top - vh && r.top < v.bottom + vh;
        if (!near) { unbuild(k); continue; }
        const o = o0 || build(k, r);
        o.wrap.style.transform = `translate(${r.left - er.left - el.clientLeft}px, ${r.top - er.top - el.clientTop}px)`;
        const cx = r.left + r.width / 2;
        o.strips.forEach((s, i) => {
          const a = r.top + i * o.sh, b = a + o.sh; // natural screen rows of this strip
          let ya, yb, d0, d1;
          const dt0 = (a - v.top) / Z, dt1 = (b - v.top) / Z, db0 = (v.bottom - a) / Z, db1 = (v.bottom - b) / Z;
          if (dt0 < 1 && dt0 + dt1 <= db0 + db1) { ya = v.top + Z * f(dt0); yb = v.top + Z * f(dt1); d0 = dt0; d1 = dt1; }
          else if (db1 < 1) { ya = v.bottom - Z * f(db0); yb = v.bottom - Z * f(db1); d0 = db0; d1 = db1; }
          else { s.style.transform = ''; s.style.opacity = ''; s.style.clipPath = ''; return; }
          // Each strip is a trapezoid: its top row and bottom row have their own width and centre,
          // so the outline is a smooth curve rather than steps
          const w0 = w(d0), w1 = w(d1), sx = Math.max(w0, w1), sy = Math.max(0.001, (yb - ya) / o.sh);
          const c0 = dockX + (cx - dockX) * ((w0 - cfg.dock) / (1 - cfg.dock)), c1 = dockX + (cx - dockX) * ((w1 - cfg.dock) / (1 - cfg.dock)), cm = (c0 + c1) / 2;
          const W = o.w, L = (c, ww) => W / 2 + (c - cm) / sx - (W * ww) / sx / 2, R = (c, ww) => W / 2 + (c - cm) / sx + (W * ww) / sx / 2;
          const bot = (o.sh + Math.min(1.5, 0.8 / sy)).toFixed(2); // just enough overlap to hide seams
          s.style.clipPath = `polygon(${L(c0, w0).toFixed(1)}px 0, ${R(c0, w0).toFixed(1)}px 0, ${R(c1, w1).toFixed(1)}px ${bot}px, ${L(c1, w1).toFixed(1)}px ${bot}px)`;
          s.style.transform = `translate(${(cm - cx).toFixed(2)}px, ${(ya - a).toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
          const d = Math.min(d0, d1);
          s.style.opacity = d < 0.08 ? Math.max(0, d / 0.08).toFixed(3) : '';
        });
      }
      for (const k of [...warp.keys()]) if (!k.isConnected || k.parentElement !== el) unbuild(k);
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible && !document.hidden) { last = 0; lastY = pos(); raf = requestAnimationFrame(tick); } };
    const onUser = () => { userAt = performance.now(); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(el);
    const src = win ? window : box;
    src.addEventListener('wheel', onUser, { passive: true });
    src.addEventListener('touchstart', onUser, { passive: true });
    src.addEventListener('pointerdown', onUser);
    document.addEventListener('visibilitychange', start);
    readCfg(); start();
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      src.removeEventListener('wheel', onUser);
      src.removeEventListener('touchstart', onUser);
      src.removeEventListener('pointerdown', onUser);
      document.removeEventListener('visibilitychange', start);
      for (const k of [...warp.keys()]) unbuild(k);
      layer.remove();
      el.style.position = prevPos;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="height:420px;overflow-y:auto;border-radius:14px;background:radial-gradient(80% 50% at 50% 0%,#1d1838,#0b0b12 70%)">
    <div data-demo-target style="--lv-genie-auto:1;display:grid;gap:18px;padding:30px 60px 40px">
      ${['fjord', 'castle', 'jellyfish', 'coast', 'aurora', 'bear', 'waterfall', 'fox'].map((n) => `<figure style="margin:0;border-radius:16px;overflow:hidden;background:#181824;box-shadow:0 12px 30px #0009"><img src="/lively/components/media/${n}.jpg" alt="" style="display:block;width:100%;height:190px;object-fit:cover"><figcaption style="padding:12px 16px;color:#ececf4;font:600 15px system-ui;text-transform:capitalize">${n}</figcaption></figure>`).join('')}
    </div>
  </div>`,
  source: 'reel: "Genie scroll" (described in chat, no capture)',
  credits: [],
});
