// Flicker grid: a fine grid of tiny squares that flicker on and off at random, drawn on a canvas behind the content.
// Technique: one opacity per cell in a Float32Array, a random subset re-rolled each frame (chance x dt), repainted with fillRect.
// Follows the approach of Magic UI's FlickeringGrid (MIT); the code here is original.
Lively.component({
  name: 'flicker-grid',
  label: 'Flicker grid',
  category: 'background',
  vibe: ['techy', 'minimal'],
  example: 'add a flickering pixel grid behind this',
  match: /\b(flicker(?:ing)? (?:pixel |led |square )?grid|led grid(?: background)?|(?:random(?:ly)? )?twinkl\w* (?:squares|pixels)|flicker(?:ing)? (?:squares|pixels))\b/,
  target: 'self',
  vars: {
    '--lv-flicker-size': ['<length>', '4px'],
    '--lv-flicker-gap': ['<length>', '3px'],
    '--lv-flicker-chance': ['<number>', '0.3'],
    '--lv-flicker-max': ['<number>', '0.3'],
  },
  css: `
    [data-lv-fx~="flicker-grid"] > canvas[data-lv-fx-layer="flicker-grid"] {
      position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none;
    }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    const cv = document.createElement('canvas');
    cv.setAttribute('data-lv-fx-layer', 'flicker-grid');
    cv.setAttribute('aria-hidden', 'true');
    el.prepend(cv);
    const g = cv.getContext('2d');
    let cols = 0, rows = 0, cells = new Float32Array(0), step = 7, dpr = 1;
    let raf = 0, last = 0, visible = true, alive = true;
    const num = (cs, n, d) => parseFloat(cs.getPropertyValue(n)) || d;

    const layout = () => {
      const cs = getComputedStyle(cv);
      step = Math.max(2, num(cs, '--lv-flicker-size', 4) + num(cs, '--lv-flicker-gap', 3));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cols = Math.ceil(w / step);
      rows = Math.ceil(h / step);
      cells = new Float32Array(cols * rows);
      const max = num(cs, '--lv-flicker-max', 0.3);
      for (let i = 0; i < cells.length; i++) cells[i] = Math.random() * max;
      draw(0);
    };

    function draw(dt) {
      const cs = getComputedStyle(cv);
      const size = num(cs, '--lv-flicker-size', 4);
      const chance = num(cs, '--lv-flicker-chance', 0.3);
      const max = num(cs, '--lv-flicker-max', 0.3);
      const k = (ctx.reduced ? 1 : num(cs, '--lv-fx-in', 0)) * Math.min(3, num(cs, '--lv-fx-strength', 1));
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      g.fillStyle = cs.getPropertyValue('--lv-fx-color').trim() || '#8b6cff';
      const p = chance * dt;
      for (let i = 0; i < cells.length; i++) {
        if (dt && Math.random() < p) cells[i] = Math.random() * max;
        g.globalAlpha = Math.min(1, cells[i] * k);
        g.fillRect((i % cols) * step, Math.floor(i / cols) * step, size, size);
      }
      g.globalAlpha = 1;
    }

    const frame = (t) => {
      raf = 0;
      if (!alive || !visible || document.hidden) return;
      const dt = Math.min(0.1, (t - (last || t)) / 1000) / (parseFloat(getComputedStyle(cv).getPropertyValue('--lv-fx-speed')) || 1);
      last = t;
      draw(dt * 60 / 4);
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (ctx.reduced || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const halt = () => { cancelAnimationFrame(raf); raf = 0; };

    const ro = new ResizeObserver(() => { layout(); kick(); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? kick() : halt(); });
    io.observe(el);
    const vis = () => (document.hidden ? halt() : kick());
    document.addEventListener('visibilitychange', vis);
    layout();
    kick();

    return () => {
      alive = false;
      halt();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
      cv.remove();
      el.style.position = prev.position;
      el.style.isolation = prev.isolation;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:100%;max-width:520px;height:220px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#0d0d14;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><div style="font-weight:600;font-size:22px">Built for speed</div><div style="opacity:.65">Every pixel earns its place.</div></div>`,
  source: 'github.com/magicuidesign/magicui — flickering-grid',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (FlickeringGrid); original code' }],
});
