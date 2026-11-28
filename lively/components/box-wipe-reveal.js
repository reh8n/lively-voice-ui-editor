// Box wipe reveal: an opaque colour block covers the heading, then its leading edge slides off to the right
// once the element scrolls into view. Technique after Inspira UI BoxReveal (MIT); written from scratch.
// The cover is an aria-hidden layer; it wipes away with clip-path so it never spills outside the element.
// If IntersectionObserver is missing, or under reduced motion, no cover is ever shown.
Lively.component({
  name: 'box-wipe-reveal',
  label: 'Box wipe reveal',
  category: 'load-in',
  vibe: ['bold', 'premium'],
  example: 'reveal the title with a sliding colour box',
  match: /\b(box[- ](?:wipe|reveal)|(?:sliding|slide[sd]?|wipe[sd]?) (?:off )?(?:colou?red? )?(?:box|bar|block)|(?:colou?r(?:ed)?|solid) (?:box|block|bar)\b[^.]{0,40}\b(?:reveal|wipe|slide|uncover)\w*|reveal\w*[^.]{0,30}\b(?:with|by|using) (?:a |an )?(?:sliding |coloured |colored |colour |color )*(?:box|bar|block))\b/,
  target: 'self',
  vars: {
    '--lv-boxwipe-delay': ['<time>', '250ms'],
  },
  css: `
    [data-lv-fx~="box-wipe-reveal"] > [data-lv-fx-layer="box-wipe-reveal"] {
      position: absolute; inset: 0; pointer-events: none; z-index: 1; border-radius: inherit;
      background: var(--lv-fx-color);
      opacity: var(--lv-fx-in);
      clip-path: inset(0 0 0 0);
    }
    [data-lv-fx~="box-wipe-reveal"] > [data-lv-fx-layer="box-wipe-reveal"][data-state="go"] {
      animation: lv-boxwipe-off calc(500ms * var(--lv-fx-speed)) cubic-bezier(.5,0,.9,.6) var(--lv-boxwipe-delay) both;
    }
    [data-lv-fx~="box-wipe-reveal"] > [data-lv-fx-layer="box-wipe-reveal"][data-state="done"] { display: none; }
    @keyframes lv-boxwipe-off {
      from { clip-path: inset(0 0 0 0); }
      to   { clip-path: inset(0 0 0 101%); }
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="box-wipe-reveal"] > [data-lv-fx-layer="box-wipe-reveal"] { display: none; }
    }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'box-wipe-reveal');
    layer.setAttribute('aria-hidden', 'true');
    let io;
    if (ctx.reduced) layer.setAttribute('data-state', 'done');
    else {
      layer.setAttribute('data-state', 'idle');
      layer.addEventListener('animationend', () => layer.setAttribute('data-state', 'done'));
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver((es) => {
          if (!es.some((e) => e.isIntersecting)) return;
          io.disconnect();
          layer.setAttribute('data-state', 'go');
        }, { threshold: 0.2 });
        io.observe(el);
      } else layer.setAttribute('data-state', 'done');
    }
    el.append(layer);
    return () => {
      io?.disconnect();
      layer.remove();
      el.style.position = prev.position;
      el.style.isolation = prev.isolation;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="padding:56px 32px;border-radius:16px;background:#0e0e16;font-family:system-ui,sans-serif">
    <h2 data-demo-target style="margin:0;display:inline-block;font-size:48px;line-height:1.15;letter-spacing:-0.02em;font-weight:800;color:#f4f2ff">Make it unmissable</h2>
  </div>`,
  source: 'github.com/unovue/inspira-ui BoxReveal (technique only)',
  credits: [{ name: 'Inspira UI', url: 'https://github.com/unovue/inspira-ui', license: 'MIT', use: 'technique reference (box-reveal)' }],
});
