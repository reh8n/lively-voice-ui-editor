// Marching ants: a crisp dashed outline whose dashes crawl around the element, following its border-radius.
// Technique: an aria-hidden SVG overlay holding one <rect rx>; pathLength is normalised so the dash count divides
// the perimeter evenly (no seam), and stroke-dashoffset animates by exactly one period per loop.
// Original code; the selection-marquee look is a common CSS/SVG idiom.
Lively.component({
  name: 'marching-ants',
  label: 'Marching ants',
  category: 'background',
  vibe: ['retro', 'techy'],
  example: 'add a marching ants border',
  match: /\b(marching ants|(?:animated|moving|crawling) dash\w*(?: (?:outline|border))?|dashed (?:outline|border) (?:that )?(?:moves|crawls|animates)|selection[- ]style (?:border|outline)|dashes (?:moving|crawling|running) around)\b/,
  target: 'self',
  vars: {
    '--lv-ants-dash': ['<length>', '8px'],
    '--lv-ants-width': ['<length>', '2px'],
  },
  css: `
    @keyframes lv-ants-march { to { stroke-dashoffset: -1; } }
    [data-lv-fx~="marching-ants"] > svg[data-lv-fx-layer="marching-ants"] {
      position: absolute; pointer-events: none; overflow: visible; z-index: 1;
      opacity: calc(var(--lv-fx-in) * min(1, var(--lv-fx-strength)));
    }
    [data-lv-fx-layer="marching-ants"] rect {
      fill: none; stroke: var(--lv-fx-color); stroke-width: var(--lv-ants-width);
      stroke-dasharray: .571 .429; stroke-dashoffset: 0;
      animation: lv-ants-march calc(1s * var(--lv-fx-speed)) linear infinite;
    }
    [data-lv-fx-layer="marching-ants"][data-reduced] rect { animation: none; }
    @media (prefers-reduced-motion: reduce) { [data-lv-fx-layer="marching-ants"] rect { animation: none; } }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('data-lv-fx-layer', 'marching-ants');
    svg.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) svg.setAttribute('data-reduced', '');
    const rect = document.createElementNS(NS, 'rect');
    rect.setAttribute('pathLength', '1');
    svg.append(rect);
    el.append(svg);

    const fit = () => {
      const cs = getComputedStyle(el), vs = getComputedStyle(svg);
      const w = el.offsetWidth, h = el.offsetHeight;
      const sw = parseFloat(vs.getPropertyValue('--lv-ants-width')) || 2;
      const dash = Math.max(2, parseFloat(vs.getPropertyValue('--lv-ants-dash')) || 8);
      const rad = (v, ref) => (v.endsWith('%') ? (parseFloat(v) / 100) * ref : parseFloat(v) || 0);
      const r = Math.max(0, Math.min(rad(cs.borderTopLeftRadius.split(' ')[0], Math.min(w, h)), w / 2, h / 2) - sw / 2);
      const rw = Math.max(1, w - sw), rh = Math.max(1, h - sw);
      svg.style.left = -el.clientLeft + 'px';
      svg.style.top = -el.clientTop + 'px';
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      rect.setAttribute('x', sw / 2);
      rect.setAttribute('y', sw / 2);
      rect.setAttribute('width', rw);
      rect.setAttribute('height', rh);
      rect.setAttribute('rx', r);
      // whole number of dash periods around the path so the loop is seamless
      const perim = 2 * (rw + rh) - 8 * r + 2 * Math.PI * r;
      const n = Math.max(2, Math.round(perim / (dash * 1.75)));
      rect.style.strokeDasharray = `${0.571 / n} ${0.429 / n}`;
      rect.style.setProperty('--lv-ants-n', n);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    // settings (dash size, width) arrive as inline custom properties
    const mo = new MutationObserver(fit);
    mo.observe(el, { attributes: true, attributeFilter: ['style'] });

    return () => {
      ro.disconnect();
      mo.disconnect();
      svg.remove();
      el.style.position = prev.position;
      el.style.isolation = prev.isolation;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:320px;padding:28px;border-radius:20px;background:#14141c;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif"><div style="font-weight:600;font-size:17px;margin-bottom:6px">Drop files here</div><div style="opacity:.65">Or click to browse your computer.</div></div>`,
  source: 'CSS Secrets marching ants (idea only)',
  credits: [],
});
