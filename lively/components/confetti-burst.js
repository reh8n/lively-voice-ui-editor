/* Adapted from catdad/canvas-confetti/src/confetti.js, ISC, (c) Kiril Vatev.
   Technique only: per-particle launch angle/velocity, velocity decay 0.9 per tick, gravity, wobble and tilt flutter, fade over
   200 ticks. Rewritten as a small canvas 2D system; the overlay canvas exists only while a burst is running. */
Lively.component({
  name: 'confetti-burst',
  label: 'Confetti burst',
  category: 'hover',
  vibe: ['playful', 'bold'],
  example: 'confetti when I click the button',
  match: /\b(confetti|party popper|celebrat\w+(?: (?:on|when|with))?|burst of (?:colou?red )?(?:paper|particles))\b/,
  target: 'self',
  vars: {
    '--lv-confetti-count': ['<number>', '50'],
    '--lv-confetti-spread': ['<number>', '55'],
    '--lv-confetti-velocity': ['<number>', '45'],
  },
  css: '',
  setup(el) {
    const COLORS = ['#26ccff', '#a25afd', '#ff5e7e', '#88ff5a', '#fcff42', '#ffa62d', '#ff36ff'];
    let canvas = null, ctx2 = null, raf = 0, last = 0, acc = 0, parts = [], cfg = null;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; canvas?.remove(); canvas = ctx2 = null; parts = []; };
    const read = () => {
      const cs = getComputedStyle(el), g = (p, d) => { const v = parseFloat(cs.getPropertyValue(p)); return Number.isNaN(v) ? d : v; };
      return { count: g('--lv-confetti-count', 50), spread: g('--lv-confetti-spread', 55), vel: g('--lv-confetti-velocity', 45),
        strength: g('--lv-fx-strength', 1), speed: Math.max(0.1, g('--lv-fx-speed', 1)), inn: g('--lv-fx-in', 1), color: cs.getPropertyValue('--lv-fx-color').trim() };
    };
    const frame = (now) => {
      raf = 0;
      acc += Math.min(0.1, (now - last) / 1000) * 60 / cfg.speed;
      last = now;
      for (; acc >= 1; acc--) {
        for (const p of parts) {
          p.x += Math.cos(p.a) * p.v; p.y += Math.sin(p.a) * p.v + 3; // gravity 1 (x3 like canvas-confetti)
          p.v *= 0.9; p.wob += p.ws; p.tilt += 0.1; p.t++;
        }
        parts = parts.filter((p) => p.t < 200);
      }
      ctx2.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of parts) {
        ctx2.globalAlpha = 1 - p.t / 200;
        ctx2.fillStyle = p.c;
        ctx2.save();
        ctx2.translate(p.x + 10 * Math.cos(p.wob), p.y + 10 * Math.sin(p.wob));
        ctx2.rotate(p.rot);
        ctx2.scale(1, Math.abs(Math.cos(p.tilt)) + 0.15);
        if (p.circle) { ctx2.beginPath(); ctx2.arc(0, 0, 4, 0, 6.2832); ctx2.fill(); } else ctx2.fillRect(-5, -3, 10, 6);
        ctx2.restore();
      }
      if (parts.length) raf = requestAnimationFrame(frame); else stop();
    };
    const fire = () => {
      cfg = read();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (el.animate) el.animate({ scale: [1, 1.04, 1] }, { duration: 220, easing: 'ease-out' });
        return;
      }
      const r = el.getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top + r.height / 2;
      if (!canvas) {
        const dpr = Math.min(2, devicePixelRatio || 1);
        canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.setAttribute('data-lv-fx-layer', 'confetti-burst');
        canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
        canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000';
        ctx2 = canvas.getContext('2d');
        ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
        document.body.append(canvas);
        last = performance.now(); acc = 0;
      }
      const n = Math.round(cfg.count * cfg.strength * cfg.inn), spread = (cfg.spread * Math.PI) / 180;
      for (let i = 0; i < n; i++) {
        parts.push({
          x: ox, y: oy, a: -Math.PI / 2 + spread * (Math.random() - 0.5), v: cfg.vel * (0.5 + Math.random()),
          wob: Math.random() * 10, ws: Math.min(0.11, Math.random() * 0.1 + 0.05), tilt: Math.random() * 6.28, rot: Math.random() * 6.28,
          c: i % 4 === 0 && cfg.color ? cfg.color : COLORS[i % COLORS.length], circle: i % 3 === 0, t: 0,
        });
      }
      if (!raf && parts.length) raf = requestAnimationFrame(frame); else if (!parts.length) stop();
    };
    const native = /^(BUTTON|A|INPUT|SELECT|SUMMARY|TEXTAREA)$/;
    const key = (e) => {
      // native controls already turn Enter/Space into a click; other elements get the keys directly
      if (e.repeat || e.target !== el || native.test(el.tagName) || (e.key !== 'Enter' && e.key !== ' ')) return;
      fire();
    };
    el.addEventListener('click', fire);
    el.addEventListener('keydown', key);
    return () => { el.removeEventListener('click', fire); el.removeEventListener('keydown', key); stop(); };
  },
  demo: `<button data-demo-target style="padding:14px 28px;border:0;border-radius:999px;background:#8b6cff;color:#fff;font:700 16px system-ui,sans-serif;cursor:pointer">Celebrate</button>`,
  source: 'github.com/catdad/canvas-confetti; magicui confetti button',
  credits: [{ name: 'canvas-confetti', url: 'https://github.com/catdad/canvas-confetti', license: 'ISC', use: 'particle physics reference (decay, gravity, wobble, tilt)' }],
});
