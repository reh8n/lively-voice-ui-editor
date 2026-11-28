// Genie scroll: while you scroll, the cards inside pinch toward one edge like the macOS Genie
// minimise, harder the faster you go, and spring back to their normal shape when you stop.
// Original code: smoothed scroll velocity drives one curved clip-path polygon plus a slight
// stretch, written as inherited CSS variables on the container (one write per frame for all cards).
Lively.component({
  name: 'genie-scroll',
  label: 'Genie scroll',
  category: 'scroll',
  vibe: ['playful', 'bold'],
  example: 'add a genie pinch when I scroll',
  match: /\b(genie(?: effect| scroll\w*| pinch\w*)?|(?:cards?|items?|tiles?|it|them) (?:pinch|squeeze|suck)\w* (?:in )?(?:like a genie|when|as|while) ?(?:i |you )?(?:scroll\w*)?|pinch(?:es|ing)? (?:on|when|as|while) (?:i |you )?scroll\w*|mac(?:os)? minimi[sz]e (?:effect|animation))\b/,
  target: 'self',
  vars: {
    '--lv-genie-pinch': ['<number>', '0.42'],
    '--lv-genie-auto': ['<number>', '0'],
    '--lv-genie-p': ['<number>', '0', 'internal'],
  },
  css: `
    [data-lv-fx~="genie-scroll"] > :not([data-lv-fx-layer]) {
      clip-path: var(--lv-genie-clip, none);
      scale: 1 calc(1 + var(--lv-genie-p) * 0.14 * var(--lv-fx-in));
      transform-origin: 50% var(--lv-genie-origin, 0%);
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="genie-scroll"] > :not([data-lv-fx-layer]) { clip-path: none; scale: none; }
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
    let raf = 0, visible = true, last = 0, lastY = pos(), vel = 0, p = 0, pv = 0, t = 0, dir = 1, n = 0, cfg = { pinch: 0.42, auto: 0, str: 1, inn: 1 };
    const readCfg = () => {
      const cs = getComputedStyle(el), g = (q, d) => { const v = parseFloat(cs.getPropertyValue(q)); return Number.isFinite(v) ? v : d; };
      cfg = { pinch: g('--lv-genie-pinch', 0.42), auto: g('--lv-genie-auto', 0), str: g('--lv-fx-strength', 1), inn: g('--lv-fx-in', 1) };
    };
    // Sides curve in toward the pinched edge: inset grows with an ease along the card
    const clip = (amt, down) => {
      const L = [], R = [], N = 14;
      for (let i = 0; i <= N; i++) {
        const s = i / N, along = down ? s : 1 - s;
        const ins = amt * 50 * Math.pow(along, 1.8);
        const y = (s * 100).toFixed(2);
        L.push(`${ins.toFixed(2)}% ${y}%`);
        R.unshift(`${(100 - ins).toFixed(2)}% ${y}%`);
      }
      return `polygon(${L.join(',')},${R.join(',')})`;
    };
    const tick = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      if (n++ % 15 === 0) readCfg();
      const y = pos();
      let raw = dt > 0 ? (y - lastY) / dt : 0;
      lastY = y;
      // Demo mode: pretend someone flicks the scroll every couple of seconds
      if (cfg.auto > 0) { t += dt; const ph = t % 2.6; raw += ph < 0.45 ? Math.sin((ph / 0.45) * Math.PI) * 2600 * (Math.floor(t / 2.6) % 2 ? -1 : 1) : 0; }
      vel += (raw - vel) * (1 - Math.exp(-dt * 10));
      if (Math.abs(vel) > 60) dir = vel > 0 ? 1 : -1;
      const target = Math.min(1, Math.abs(vel) / 2200) * Math.min(2, cfg.str);
      // Spring toward the target so it snaps back with a little wobble when scrolling stops
      pv += ((target - p) * 220 - pv * 18) * dt;
      p = Math.max(0, p + pv * dt);
      const amt = Math.min(0.95, p * cfg.pinch * cfg.inn);
      el.style.setProperty('--lv-genie-p', p.toFixed(4));
      if (amt < 0.002) { el.style.removeProperty('--lv-genie-clip'); }
      else { el.style.setProperty('--lv-genie-clip', clip(amt, dir > 0)); el.style.setProperty('--lv-genie-origin', dir > 0 ? '0%' : '100%'); }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible && !document.hidden) { last = 0; lastY = pos(); raf = requestAnimationFrame(tick); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(el);
    document.addEventListener('visibilitychange', start);
    readCfg(); start();
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      document.removeEventListener('visibilitychange', start);
      for (const v of ['--lv-genie-p', '--lv-genie-clip', '--lv-genie-origin']) el.style.removeProperty(v);
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="height:400px;overflow-y:auto;border-radius:14px;background:#0d0d14">
    <div data-demo-target style="--lv-genie-auto:1;display:grid;gap:16px;padding:20px 28px 40px">
      ${['fjord', 'castle', 'jellyfish', 'coast', 'aurora', 'bear'].map((n) => `<figure style="margin:0;border-radius:16px;overflow:hidden;background:#181824"><img src="/lively/components/media/${n}.jpg" alt="" style="display:block;width:100%;height:170px;object-fit:cover"><figcaption style="padding:12px 16px;color:#ececf4;font:600 15px system-ui;text-transform:capitalize">${n}</figcaption></figure>`).join('')}
    </div>
  </div>`,
  source: 'reel: "Genie scroll" (described in chat, no capture)',
  credits: [],
});
