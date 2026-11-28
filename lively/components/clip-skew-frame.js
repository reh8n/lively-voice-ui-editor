// Clip-skew frame: on hover an image's frame becomes a gentle parallelogram and shrinks a touch while the picture inside zooms.
// Adapted from codse/animata/animata/image/skew-image.tsx, MIT, (c) Animata
// (clip-path polygon 0 5% / 100% 0 / 100% 95% / 0 100%, scale .95, inner zoom 1.25 after 150ms). The polygon is driven by a
// registered progress variable so skew, shrink and zoom share one transition; on a bare <img> the clip is counter-scaled
// so the frame stays put while the picture zooms inside it.
Lively.component({
  name: 'clip-skew-frame',
  label: 'Clip-skew frame',
  category: 'hover',
  vibe: ['bold', 'playful'],
  example: 'skew the image frame on hover',
  match: /\b(skew (?:the |these |this )?(?:image|photo|picture)s?(?: frames?)?|(?:image|photo|picture) (?:frames?|corners) (?:skew|slant|tilt)s?|(?:image )?corners? slant|zoom inside a (?:tilted|skewed) frame|clip[- ]skew(?: frame)?|clip[- ]path hover on (?:the )?(?:gallery )?images?)\b/,
  target: 'self',
  vars: {
    '--lv-csf-skew': ['<percentage>', '5%'],
    '--lv-csf-zoom': ['<number>', '1.25'],
    '--lv-csf-t': ['<number>', '0', 'internal'],
    '--lv-csf-z': ['<number>', '0', 'internal'],
  },
  css: `
    [data-lv-fx~="clip-skew-frame"] {
      --lv-csf-m: 1;
      /* zoom progress of the picture (inner mode follows --lv-csf-z, which lags 150ms) */
      --lv-csf-zoomed: calc(1 + (var(--lv-csf-zoom) - 1) * var(--lv-fx-strength) * var(--lv-fx-in) * var(--lv-csf-m));
      --lv-csf-S: calc(var(--lv-csf-skew) * var(--lv-csf-t) * var(--lv-fx-in) * var(--lv-fx-strength));
      --lv-csf-B: calc(60px * (1 - var(--lv-csf-t) * var(--lv-fx-in)));
      --lv-csf-Z: 1;
      scale: calc(1 - .05 * var(--lv-csf-t) * var(--lv-fx-in) * var(--lv-csf-m));
      clip-path: polygon(
        calc(0% - var(--lv-csf-B)) calc(var(--lv-csf-S) - var(--lv-csf-B)),
        calc(100% + var(--lv-csf-B)) calc(0% - var(--lv-csf-B)),
        calc(100% + var(--lv-csf-B)) calc(100% - var(--lv-csf-S) + var(--lv-csf-B)),
        calc(0% - var(--lv-csf-B)) calc(100% + var(--lv-csf-B)));
      transition: --lv-csf-t calc(.3s * var(--lv-fx-speed)) ease-in-out, --lv-csf-z calc(.3s * var(--lv-fx-speed)) ease-in-out calc(.15s * var(--lv-fx-speed));
    }
    [data-lv-fx~="clip-skew-frame"]:is(:hover, :focus-visible, :has(:focus-visible)) { --lv-csf-t: 1; --lv-csf-z: 1; }
    /* the element is the image itself: zoom the element, shrink the clip by the same factor so the frame holds */
    [data-lv-fx~="clip-skew-frame"][data-lv-csf="self"] {
      --lv-csf-Z: calc(1 + (var(--lv-csf-zoomed) - 1) * var(--lv-csf-t));
      scale: calc((1 - .05 * var(--lv-csf-t) * var(--lv-fx-in) * var(--lv-csf-m)) * var(--lv-csf-Z));
      clip-path: polygon(
        calc(50% - (50% + var(--lv-csf-B)) / var(--lv-csf-Z)) calc(50% - (50% - var(--lv-csf-S) + var(--lv-csf-B)) / var(--lv-csf-Z)),
        calc(50% + (50% + var(--lv-csf-B)) / var(--lv-csf-Z)) calc(50% - (50% + var(--lv-csf-B)) / var(--lv-csf-Z)),
        calc(50% + (50% + var(--lv-csf-B)) / var(--lv-csf-Z)) calc(50% + (50% - var(--lv-csf-S) + var(--lv-csf-B)) / var(--lv-csf-Z)),
        calc(50% - (50% + var(--lv-csf-B)) / var(--lv-csf-Z)) calc(50% + (50% + var(--lv-csf-B)) / var(--lv-csf-Z)));
    }
    [data-lv-fx~="clip-skew-frame"] [data-lv-csf-img] {
      scale: calc(1 + (var(--lv-csf-zoomed) - 1) * var(--lv-csf-z));
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="clip-skew-frame"] { --lv-csf-m: 0; transition: none; }
    }
    [data-lv-fx~="clip-skew-frame"][data-reduced] { --lv-csf-m: 0; transition: none; }
  `,
  setup(el, ctx) {
    // Zoom the first image inside; with none (or when el is the image) zoom the element itself
    const img = el.matches('img') ? null : el.querySelector('img');
    if (img) img.setAttribute('data-lv-csf-img', ''); else el.setAttribute('data-lv-csf', 'self');
    if (ctx.reduced) el.setAttribute('data-reduced', '');
    return () => {
      if (img) img.removeAttribute('data-lv-csf-img');
      el.removeAttribute('data-lv-csf');
      el.removeAttribute('data-reduced');
    };
  },
  demo: `<img data-demo-target alt="" width="240" height="170" style="display:block;width:240px;height:170px;object-fit:cover;border-radius:14px" src="data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 170"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b6cff"/><stop offset="1" stop-color="#ff6c9d"/></linearGradient></defs><rect width="240" height="170" fill="url(#g)"/><circle cx="170" cy="60" r="34" fill="#ffe9a8"/><path d="M0 170 70 80 120 130 160 95 240 170Z" fill="#1b1b2e"/></svg>')}">`,
  source: 'library/scout/effects-scout-v2-2026-11-03.json (clip-skew-frame)',
  credits: [{ name: 'Animata (skew-image)', url: 'https://github.com/codse/animata', license: 'MIT', use: 'adapted technique (clip-path polygon + scale + inner zoom)' }],
});
