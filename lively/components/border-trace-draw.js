// Border trace draw: on hover a thin line draws itself once around the element's outline, starting at the top-left, and holds.
// Technique: aria-hidden SVG overlay (sized by ResizeObserver) with a <rect rx=border-radius pathLength="100">; stroke-dashoffset 100 -> 0.
// Look from library/scout/effects-scout-v2-2026-11-03.json (border-trace-draw); code is original.
Lively.component({
  name: 'border-trace-draw',
  label: 'Border trace draw',
  category: 'border',
  vibe: ['minimal', 'premium', 'techy'],
  example: 'draw a line around the button on hover',
  match: /\b(border[- ]trace|trace the (?:border|outline|edge)|(?:draw|draws|drawing) (?:a |the )?(?:thin )?(?:line|outline|border|stroke) around|outline traces? itself|border (?:that )?draws? itself|stroke draws? around)\b/,
  target: 'self',
  vars: {
    '--lv-trace-width': ['<length>', '2px'],
    '--lv-trace-duration': ['<number>', '0.6'],
  },
  css: `
    [data-lv-fx~="border-trace-draw"] > [data-lv-fx-layer="border-trace-draw"] {
      position: absolute; left: 0; top: 0; pointer-events: none; z-index: 1; overflow: visible;
    }
    [data-lv-fx~="border-trace-draw"] > [data-lv-fx-layer="border-trace-draw"] svg { display: block; overflow: visible; }
    [data-lv-fx~="border-trace-draw"] > [data-lv-fx-layer="border-trace-draw"] rect {
      fill: none; stroke: var(--lv-fx-color); stroke-width: calc(var(--lv-trace-width) * var(--lv-fx-strength));
      stroke-opacity: var(--lv-fx-in); stroke-dasharray: 100 100; stroke-dashoffset: 100; stroke-linecap: butt;
      transition: stroke-dashoffset calc(var(--lv-trace-duration) * 1s * var(--lv-fx-speed)) ease-in-out;
    }
    [data-lv-fx~="border-trace-draw"]:hover > [data-lv-fx-layer="border-trace-draw"] rect,
    [data-lv-fx~="border-trace-draw"]:focus-visible > [data-lv-fx-layer="border-trace-draw"] rect { stroke-dashoffset: 0; }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="border-trace-draw"] > [data-lv-fx-layer="border-trace-draw"] rect { transition: none; }
    }
  `,
  setup(el) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const NS = 'http://www.w3.org/2000/svg';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'border-trace-draw');
    layer.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS(NS, 'svg');
    const rect = document.createElementNS(NS, 'rect');
    rect.setAttribute('pathLength', '100');
    svg.append(rect);
    layer.append(svg);
    el.append(layer);
    // Match the border box exactly (the layer's origin is the padding box, so shift by the border width)
    const fit = () => {
      const w = el.offsetWidth, h = el.offsetHeight, cs = getComputedStyle(el);
      const rx = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2);
      layer.style.left = -el.clientLeft + 'px';
      layer.style.top = -el.clientTop + 'px';
      svg.setAttribute('width', w); svg.setAttribute('height', h);
      for (const [k, v] of [['x', 0], ['y', 0], ['width', w], ['height', h], ['rx', rx]]) rect.setAttribute(k, v);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => {
      ro.disconnect();
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<button data-demo-target style="padding:14px 28px;border-radius:14px;border:1px solid rgba(255,255,255,.15);background:#14141c;color:#e8e8f0;font:600 15px system-ui,sans-serif;cursor:pointer">Hover to trace</button>`,
  source: 'Codrops SVG border animation (idea only) — library/scout/effects-scout-v2-2026-11-03.json#border-trace-draw',
  credits: [],
});
