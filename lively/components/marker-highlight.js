// Marker highlight: a hand-drawn felt-tip stroke sketches itself behind the text when it scrolls into view.
// Technique: measure the text line boxes (Range client rects), build a wobbly SVG path per line (own small generator, no
// rough-notation), and draw each pass with stroke-dashoffset (pathLength=1). Styles: highlight, underline, circle, box, strike.
// Redrawn on resize. Idea follows Highlighter / rough-notation (Magic UI, MIT); the code is original.
Lively.component({
  name: 'marker-highlight',
  label: 'Marker highlight',
  category: 'text',
  vibe: ['playful', 'bold'],
  example: 'highlight this phrase like a marker',
  match: /\b(highlight(?:s|ed)? (?:this |that |the )?(?:phrase|words?|text|price|part)?\s?(?:like|with|using) (?:a )?(?:highlighter|marker|felt[- ]?tip)|(?:marker|highlighter|felt[- ]?tip) (?:pen )?(?:highlight|stroke|effect)\w*|hand[- ]?drawn (?:underline|circle|box|highlight|scribble)\w*|(?:scribble|sketch|draw) (?:a |an )?(?:circle|box|ring|scribble) (?:around|under|through)|(?:scribble|sketch|draw) (?:a |an )?(?:underline|line) (?:under|through)|look like someone (?:highlighted|circled|underlined) it|(?:circle|ring) (?:around )?(?:this |the |that )?(?:word|price|phrase))\b/,
  target: 'self',
  vars: {
    '--lv-marker-style': ['*', 'highlight'],
    '--lv-marker-passes': ['<number>', '2'],
    '--lv-marker-width': ['<length>', '3px'],
  },
  css: `
    [data-lv-fx-layer="marker-highlight"] { position: absolute; left: 0; top: 0; width: 0; height: 0; pointer-events: none; z-index: -1; opacity: var(--lv-fx-in); overflow: visible; }
    [data-lv-fx-layer="marker-highlight"] svg { position: absolute; left: 0; top: 0; overflow: visible; }
    [data-lv-fx-layer="marker-highlight"] path {
      fill: none; stroke: var(--lv-fx-color); stroke-linecap: round; stroke-linejoin: round;
      stroke-dasharray: 1; stroke-dashoffset: 1; opacity: calc(0.85 * min(1, var(--lv-fx-strength)));
    }
    [data-lv-fx-layer="marker-highlight"][data-style="highlight"] path { opacity: calc(0.45 * min(1.6, var(--lv-fx-strength))); }
    [data-lv-fx-layer="marker-highlight"][data-on] path {
      animation: lv-marker-draw calc(0.6s * var(--lv-fx-speed)) ease-out both; animation-delay: calc(var(--d) * var(--lv-fx-speed));
    }
    [data-lv-fx-layer="marker-highlight"][data-done] path { animation: none; stroke-dashoffset: 0; }
    @keyframes lv-marker-draw { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { [data-lv-fx-layer="marker-highlight"] path { animation: none !important; stroke-dashoffset: 0; } }
  `,
  setup(el, ctx) {
    const prevPos = el.style.position, prevIso = el.style.isolation, hadStyle = el.hasAttribute('style');
    const wasStatic = getComputedStyle(el).position === 'static';
    if (wasStatic) { el.style.position = 'relative'; el.style.isolation = 'isolate'; }
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'marker-highlight');
    layer.setAttribute('aria-hidden', 'true');
    el.append(layer);
    const NS = 'http://www.w3.org/2000/svg';
    const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5; // deterministic wobble, -0.5..0.5
    // Smooth curve through points (Catmull-Rom to cubic Bezier)
    const curve = (p, close) => {
      const q = close ? [p[p.length - 1], ...p, p[0], p[1]] : [p[0], ...p, p[p.length - 1]];
      let d = `M${q[1][0].toFixed(1)} ${q[1][1].toFixed(1)}`;
      for (let i = 1; i < q.length - 2; i++) {
        const [a, b, c, e] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
        d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
      }
      return d;
    };
    const line = (x0, y0, x1, y1, r, amp) => {
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 40)), pts = [];
      for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n + r() * amp, y0 + ((y1 - y0) * i) / n + r() * amp]);
      return curve(pts, false);
    };
    const shape = (style, x, y, w, h, r, pass) => {
      const j = pass * 0.6; // 2nd pass is slightly offset so it reads as a re-stroke
      if (style === 'underline') return line(x - 2, y + h - 1 + j * 2, x + w + 2, y + h - 3 - j * 2, r, 3);
      if (style === 'strike') return line(x - 3, y + h * 0.55 + j * 2, x + w + 3, y + h * 0.45 - j * 2, r, 3);
      if (style === 'box') {
        const m = 3 + j * 2, X = x - m, Y = y - m * 0.5, W = w + m * 2, H = h + m;
        return [line(X, Y, X + W, Y, r, 3), line(X + W, Y, X + W, Y + H, r, 3), line(X + W, Y + H, X, Y + H, r, 3), line(X, Y + H, X, Y, r, 3)].join('');
      }
      if (style === 'circle') {
        const cx = x + w / 2, cy = y + h / 2, rx = w / 2 + 8 + pass * 3, ry = h / 2 + 3 + pass * 2, pts = [];
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + pass * 0.4; pts.push([cx + Math.cos(a) * rx * (1 + r() * 0.08), cy + Math.sin(a) * ry * (1 + r() * 0.1)]); }
        return curve(pts, true);
      }
      return line(x - 2, y + h * 0.5 + j * 3, x + w + 2, y + h * 0.5 - j * 3, r, 2); // highlight: one fat stroke (width set below)
    };
    let played = false, io, ro;
    const draw = () => {
      layer.textContent = '';
      const style = (getComputedStyle(el).getPropertyValue('--lv-marker-style').trim().replace(/['"]/g, '') || 'highlight');
      const passes = Math.min(3, Math.max(1, Math.round(parseFloat(getComputedStyle(el).getPropertyValue('--lv-marker-passes')) || 2)));
      const sw = parseFloat(getComputedStyle(el).getPropertyValue('--lv-marker-width')) || 3;
      const box = el.getBoundingClientRect();
      const rects = [], range = document.createRange();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.data.trim()) continue;
        range.selectNodeContents(n);
        rects.push(...[...range.getClientRects()].filter((r) => r.width > 2 && r.height > 2));
      }
      layer.setAttribute('data-style', style);
      const svg = document.createElementNS(NS, 'svg');
      rects.forEach((rc, li) => {
        const x = rc.left - box.left - el.clientLeft, y = rc.top - box.top - el.clientTop;
        for (let p = 0; p < (style === 'highlight' ? 1 : passes); p++) {
          const path = document.createElementNS(NS, 'path');
          path.setAttribute('d', shape(style, x, y, rc.width, rc.height, rng(97 + li * 31 + p * 7), p));
          path.setAttribute('pathLength', '1');
          path.setAttribute('stroke-width', style === 'highlight' ? (rc.height * 0.82).toFixed(1) : sw);
          path.style.setProperty('--d', `${(li * 0.45 + p * 0.5).toFixed(2)}s`);
          svg.append(path);
        }
      });
      layer.append(svg);
      if (played) layer.setAttribute('data-done', '');
    };
    const play = () => {
      played = true; layer.setAttribute('data-on', '');
      let left = layer.querySelectorAll('path').length;
      layer.addEventListener('animationend', () => { if (--left <= 0) layer.setAttribute('data-done', ''); });
    };
    draw();
    if (ctx.reduced) { played = true; layer.setAttribute('data-done', ''); }
    else {
      io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting) && !played) { play(); io.disconnect(); } }, { threshold: 0.4 });
      io.observe(el);
    }
    let w = el.offsetWidth;
    ro = new ResizeObserver(() => { if (el.offsetWidth !== w) { w = el.offsetWidth; draw(); } });
    ro.observe(el);
    return () => {
      if (io) io.disconnect();
      ro.disconnect();
      layer.remove();
      if (wasStatic) {
        el.style.position = prevPos; el.style.isolation = prevIso;
        if (!hadStyle && !el.getAttribute('style')) el.removeAttribute('style');
      }
    };
  },
  demo: `<p data-demo-target style="display:inline-block;margin:0;padding:0 6px;font:600 32px/1.5 system-ui,sans-serif;color:#e8e8f0">The simplest way to get your <span style="color:#fff">idea across</span></p>`,
  source: 'github.com/magicuidesign/magicui highlighter; github.com/rough-stuff/rough-notation (technique only)',
  credits: [
    { name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (highlighter)' },
    { name: 'rough-notation', url: 'https://github.com/rough-stuff/rough-notation', license: 'MIT', use: 'technique reference (hand-drawn annotation)' },
  ],
});
