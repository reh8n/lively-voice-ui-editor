// Cursor-lit grid: grid cells snap on under the pointer and fade out slowly behind it, leaving a short trail.
// Technique: a transparent canvas layer whose CSS background draws the faint grid lines; cells under the
// pointer get intensity 1 and decay linearly, and the rAF loop only runs while some cell is still lit.
// Asymmetric timing (instant in, ~1s out) follows Magic UI's InteractiveGridPattern (MIT); code is original.
Lively.component({
  name: 'cursor-lit-grid',
  label: 'Cursor-lit grid',
  category: 'background',
  vibe: ['techy', 'playful'],
  example: 'make the grid light up where my mouse goes',
  match: /\b(cursor[- ]lit grid|(?:interactive|hover) grid(?: background| pattern)?|grid (?:that )?(?:lights?|glows?)(?: up)? (?:under|where|around|beneath|at|as)\b[^.]{0,20}?(?:cursor|mouse|pointer|goes)|cells? (?:light|glow)\w*(?: up)? (?:under|beneath|where|at) (?:the |my )?(?:cursor|mouse|pointer)|hover trail on (?:a |the )?grid)/,
  target: 'self',
  vars: {
    '--lv-litgrid-cell': ['<length>', '36px'],
    '--lv-litgrid-fade': ['<number>', '1'],
  },
  css: `
    [data-lv-fx~="cursor-lit-grid"] > canvas[data-lv-fx-layer="cursor-lit-grid"] {
      position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none;
      --lv-lg-line: color-mix(in srgb, var(--lv-fx-color) calc(14% * var(--lv-fx-in)), transparent);
      background-image:
        linear-gradient(to right, var(--lv-lg-line) 1px, transparent 1px),
        linear-gradient(to bottom, var(--lv-lg-line) 1px, transparent 1px);
      background-size: var(--lv-litgrid-cell) var(--lv-litgrid-cell);
    }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    const cv = document.createElement('canvas');
    cv.setAttribute('data-lv-fx-layer', 'cursor-lit-grid');
    cv.setAttribute('aria-hidden', 'true');
    el.prepend(cv);
    const g = cv.getContext('2d');
    let cols = 0, rows = 0, cell = 36, dpr = 1, lit = new Float32Array(0), raf = 0, last = 0, pend = null, prevCell = -1;
    const num = (cs, n, d) => parseFloat(cs.getPropertyValue(n)) || d;

    const layout = () => {
      cell = Math.max(8, num(getComputedStyle(cv), '--lv-litgrid-cell', 36));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      lit = new Float32Array(cols * rows);
      prevCell = -1;
    };

    const paint = (dt) => {
      const cs = getComputedStyle(cv);
      const k = Math.min(1, num(cs, '--lv-fx-in', 0) * Math.min(2, num(cs, '--lv-fx-strength', 1)) * 0.6 + 0);
      const fade = Math.max(0.05, num(cs, '--lv-litgrid-fade', 1) * num(cs, '--lv-fx-speed', 1));
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      g.fillStyle = cs.getPropertyValue('--lv-fx-color').trim() || '#8b6cff';
      let any = false;
      for (let i = 0; i < lit.length; i++) {
        if (lit[i] <= 0) continue;
        g.globalAlpha = lit[i] * lit[i] * k;
        g.fillRect((i % cols) * cell + 1, Math.floor(i / cols) * cell + 1, cell - 1, cell - 1);
        lit[i] = ctx.reduced ? 0 : Math.max(0, lit[i] - dt / fade);
        any = any || lit[i] > 0;
      }
      g.globalAlpha = 1;
      return any;
    };

    const frame = (t) => {
      raf = 0;
      if (pend) {
        // light every cell on the straight path from the previous cell to this one
        const c = Math.floor(pend.x / cell), r = Math.floor(pend.y / cell);
        const from = prevCell < 0 ? [c, r] : [prevCell % cols, Math.floor(prevCell / cols)];
        const n = Math.max(Math.abs(c - from[0]), Math.abs(r - from[1]), 1);
        for (let s = 1; s <= n; s++) {
          const cc = Math.round(from[0] + ((c - from[0]) * s) / n), rr = Math.round(from[1] + ((r - from[1]) * s) / n);
          if (cc >= 0 && cc < cols && rr >= 0 && rr < rows) lit[rr * cols + cc] = 1;
        }
        if (c >= 0 && c < cols && r >= 0 && r < rows) prevCell = r * cols + c;
        pend = null;
      }
      const any = paint(Math.min(0.1, (t - (last || t)) / 1000));
      last = t;
      if (any && !document.hidden) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const move = (e) => {
      const b = el.getBoundingClientRect();
      pend = { x: e.clientX - b.left - el.clientLeft, y: e.clientY - b.top - el.clientTop };
      if (ctx.reduced) lit.fill(0);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const leave = () => { prevCell = -1; };
    const ro = new ResizeObserver(layout);
    ro.observe(el);
    layout();
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      cv.remove();
      el.style.position = prev.position;
      el.style.isolation = prev.isolation;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:100%;max-width:520px;height:220px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#0d0d14;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><div style="font-weight:600;font-size:22px">Move your mouse</div><div style="opacity:.65">The grid remembers where you've been.</div></div>`,
  source: 'github.com/magicuidesign/magicui — interactive-grid-pattern',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (InteractiveGridPattern timing); original code' }],
});
