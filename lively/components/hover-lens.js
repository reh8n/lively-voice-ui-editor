// Hover lens: a circular magnifier under the pointer showing the same image, zoomed. Works on an <img> or an element with a CSS background-image.
// Technique: one fixed pointer-events:none disc whose background is the element's own image (no other fetch), sized/positioned so the
// point under the pointer sits at the disc's centre. Pop-in (scale .58 -> 1) per library/scout/effects-scout-v2-2026-11-03.json (hover-lens);
// code is original (Magic UI lens was not copied).
Lively.component({
  name: 'hover-lens',
  label: 'Magnifier lens',
  category: 'cursor',
  vibe: ['premium', 'techy'],
  example: 'add a magnifying glass to the image',
  match: /\b(magnif(?:y|ying|ier|ication)(?: (?:glass|lens))?|hover lens|zoom lens|loupe|(?:circle|round) zoom|lens (?:on|over) the (?:image|photo|picture))\b/,
  target: 'self',
  vars: {
    '--lv-lens-zoom': ['<number>', '2'],
    '--lv-lens-size': ['<length>', '160px'],
  },
  css: `
    body > [data-lv-fx-layer="hover-lens"] {
      position: fixed; left: 0; top: 0; z-index: 2147483000; pointer-events: none; box-sizing: border-box;
      width: var(--lv-lens-size); height: var(--lv-lens-size); border-radius: 50%;
      border: 2px solid color-mix(in srgb, var(--lv-fx-color) 70%, white);
      box-shadow: 0 10px 30px rgb(0 0 0 / .4), inset 0 0 0 1px rgb(0 0 0 / .25);
      background-repeat: no-repeat; background-origin: border-box; will-change: transform;
      transform: translate3d(var(--lv-lx, 0px), var(--lv-ly, 0px), 0) translate(-50%, -50%);
      opacity: 0; scale: .58;
      transition: opacity calc(.1s * var(--lv-fx-speed)) ease-out, scale calc(.1s * var(--lv-fx-speed)) ease-out;
    }
    body > [data-lv-fx-layer="hover-lens"][data-on] { opacity: var(--lv-fx-in); scale: 1; }
    @media (prefers-reduced-motion: reduce) { body > [data-lv-fx-layer="hover-lens"] { transition: none; scale: 1; } }
  `,
  setup(el, ctx) {
    if (!matchMedia('(pointer: fine)').matches) return () => {};
    const isImg = el.tagName === 'IMG';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'hover-lens');
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer); // the element may be a void <img>; the lens is fixed so its parent doesn't matter
    // The element's own image: src for <img>, the CSS background-image url otherwise (same resource, never another)
    let src = '', nw = 0, nh = 0, probe = null, raf = 0, ev = null, zoom = 2, size = 160;
    const resolve = () => {
      const cs = getComputedStyle(el);
      src = isImg ? (el.currentSrc || el.src) : ((cs.backgroundImage.match(/url\(["']?(.*?)["']?\)/) || [])[1] || '');
      layer.style.backgroundImage = src ? `url("${src}")` : 'none';
      nw = isImg ? el.naturalWidth : 0; nh = isImg ? el.naturalHeight : 0;
      if (!isImg && src) { probe = new Image(); probe.onload = () => { nw = probe.naturalWidth; nh = probe.naturalHeight; }; probe.src = src; }
    };
    const paint = () => {
      raf = 0;
      if (!ev || !src) return;
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      const fit = isImg ? cs.objectFit : cs.backgroundSize;
      let iw = r.width, ih = r.height, ix = 0, iy = 0;
      if (nw && nh && (fit === 'cover' || fit === 'contain')) {
        const s = (fit === 'cover' ? Math.max : Math.min)(r.width / nw, r.height / nh);
        iw = nw * s; ih = nh * s; ix = (r.width - iw) / 2; iy = (r.height - ih) / 2;
      }
      // The lens lives in <body>, so hand it the element's effect variables
      for (const v of ['--lv-fx-in', '--lv-fx-strength', '--lv-fx-speed', '--lv-fx-color', '--lv-lens-size']) layer.style.setProperty(v, cs.getPropertyValue(v));
      const str = parseFloat(cs.getPropertyValue('--lv-fx-strength')) || 1;
      zoom = 1 + ((parseFloat(cs.getPropertyValue('--lv-lens-zoom')) || 2) - 1) * str;
      size = parseFloat(cs.getPropertyValue('--lv-lens-size')) || 160;
      const px = ev.clientX - r.left, py = ev.clientY - r.top;
      layer.style.backgroundSize = `${iw * zoom}px ${ih * zoom}px`;
      layer.style.backgroundPosition = `${size / 2 - (px - ix) * zoom}px ${size / 2 - (py - iy) * zoom}px`;
      layer.style.setProperty('--lv-lx', ev.clientX + 'px');
      layer.style.setProperty('--lv-ly', ev.clientY + 'px');
    };
    const move = (e) => { ev = e; if (!raf) raf = requestAnimationFrame(paint); };
    const enter = (e) => { resolve(); move(e); layer.setAttribute('data-on', ''); };
    const leave = () => { layer.removeAttribute('data-on'); ev = null; };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
      if (probe) probe.onload = null;
      layer.remove();
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<img data-demo-target alt="Sample landscape" style="display:block;width:420px;height:260px;object-fit:cover;border-radius:16px" src="data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="840" height="520"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b2a8f"/><stop offset="1" stop-color="#e8794a"/></linearGradient></defs><rect width="840" height="520" fill="url(#g)"/><circle cx="620" cy="140" r="60" fill="#ffe9b0"/><path d="M0 420 L180 250 L320 380 L480 200 L700 400 L840 300 V520 H0Z" fill="#14141c"/><g fill="#fff" font-family="system-ui" font-size="22"><text x="40" y="60">Tiny detail text</text><text x="40" y="92" opacity=".7">Hover to magnify</text></g></svg>')}">`,
  source: 'Magic UI lens (behaviour) — library/scout/effects-scout-v2-2026-11-03.json#hover-lens',
  credits: [{ name: 'Magic UI lens', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'behaviour reference (zoom, pop-in values); no code copied' }],
});
