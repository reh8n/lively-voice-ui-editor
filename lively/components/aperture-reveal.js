/* Adapted from codse/animata/animata/scroll/aperture-reveal.css, MIT, (c) Animata.
   Technique: scroll progress --e (0 to 1) drives clip-path inset(... round r*(1-e)) and a counter-zoom. Rewritten for Lively:
   the zoom is applied with the `scale` property on the element itself, with the inset compensated so the window grows smoothly. */
Lively.component({
  name: 'aperture-reveal',
  label: 'Aperture reveal',
  category: 'scroll',
  vibe: ['premium', 'bold'],
  example: 'add an aperture reveal to this image',
  match: /\b(aperture(?: reveal)?|(?:image|photo|picture)s? (?:open|expand|unmask)s?(?: up)? (?:as|when|on|while|with) (?:i )?scroll\w*|reveal (?:the |this )?(?:image|photo|picture) from a (?:small )?window|scroll to unmask|iris (?:reveal|open))\b/,
  target: 'self',
  vars: {
    '--lv-aperture-start': ['<number>', '0.55'],
    '--lv-aperture-radius': ['<length>', '32px'],
    '--lv-aperture-zoom': ['<number>', '1.32'],
    '--lv-ap-e': ['<number>', '0', 'internal'],
  },
  css: `
    @keyframes lv-ap-open { from { --lv-ap-e: 0; } to { --lv-ap-e: 1; } }
    [data-lv-fx~="aperture-reveal"] {
      --lv-ap-o: max(var(--lv-ap-e), calc(1 - var(--lv-fx-in)));
      --lv-ap-w0: clamp(0.05, calc(1 - (1 - var(--lv-aperture-start)) * var(--lv-fx-strength)), 1);
      --lv-ap-w: calc(var(--lv-ap-w0) + (1 - var(--lv-ap-w0)) * var(--lv-ap-o));
      --lv-ap-s: calc(1 + (var(--lv-aperture-zoom) - 1) * (1 - var(--lv-ap-o)));
      clip-path: inset(calc((1 - var(--lv-ap-w) / var(--lv-ap-s)) * 50%) round calc(var(--lv-aperture-radius) * (1 - var(--lv-ap-o)) / var(--lv-ap-s)));
      scale: var(--lv-ap-s);
    }
    @supports (animation-timeline: view()) {
      [data-lv-fx~="aperture-reveal"][data-lv-ap="css"] {
        animation: lv-ap-open linear both;
        animation-timeline: view();
        animation-range: entry 5% cover 45%;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="aperture-reveal"] { --lv-ap-e: 1; animation: none !important; }
    }
  `,
  setup(el, ctx) {
    if (ctx.reduced) return () => {};
    if (CSS.supports('animation-timeline', 'view()')) {
      el.setAttribute('data-lv-ap', 'css');
      return () => { el.removeAttribute('data-lv-ap'); };
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = innerHeight, h = r.height;
      const e = (vh - r.top - 0.05 * h) / (0.45 * (vh + h) - 0.05 * h);
      el.style.setProperty('--lv-ap-e', Math.min(1, Math.max(0, e)).toFixed(4));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue, { passive: true });
    update();
    return () => {
      removeEventListener('scroll', queue); removeEventListener('resize', queue); cancelAnimationFrame(raf);
      el.style.removeProperty('--lv-ap-e');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<img data-demo-target alt="Gradient landscape" style="display:block;width:100%;height:220px;object-fit:cover;border-radius:12px" src="data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b6cff"/><stop offset="1" stop-color="#ff7ab6"/></linearGradient></defs><rect width="600" height="300" fill="url(#g)"/><circle cx="440" cy="90" r="46" fill="#ffe9a8"/><path d="M0 300V210L120 130 220 200 340 110 600 240V300z" fill="#1a1530"/></svg>')}">`,
  source: 'github.com/codse/animata — animata/scroll/aperture-reveal.css',
  credits: [{ name: 'Animata', url: 'https://github.com/codse/animata', license: 'MIT', use: 'aperture-reveal technique (scroll progress to clip-path inset and counter-zoom)' }],
});
