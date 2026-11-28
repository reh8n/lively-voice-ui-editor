// Particle disintegration: an image breaks into a few thousand particles where the cursor passes
// through it, then they drift back and the photo reassembles. Original code: the image is cut once
// into a grid of particles on a canvas layer (each one a piece of a sharp copy of the photo); a spring pulls each one home, the cursor
// pushes them out with a falloff, and the real <img> is shown again whenever everything is at rest.
Lively.component({
  name: 'particle-disintegrate',
  label: 'Particle disintegration',
  category: 'cursor',
  vibe: ['techy', 'bold', 'premium'],
  example: 'make the image break into particles when I hover',
  match: /\b(particle (?:disintegrat\w*|scatter\w*|dissolve\w*|image|photo)|disintegrat\w*|(?:break|burst|explode|shatter|dissolve|crumble)s? (?:it |the \w+ |this |into )?(?:in)?to particles|(?:image|photo|picture) (?:made of|from) particles|particles? (?:scatter|fly) (?:apart|away)|thanos (?:snap|effect))\b/,
  target: 'self',
  vars: {
    '--lv-pd-count': ['<number>', '4000'],
    '--lv-pd-radius': ['<length>', '80px'],
    '--lv-pd-auto': ['<number>', '0'],
  },
  css: `
    [data-lv-fx~="particle-disintegrate"] [data-lv-fx-layer="particle-disintegrate"] {
      position: absolute; pointer-events: none; z-index: 1; opacity: 0; transition: opacity .25s;
    }
    [data-lv-fx~="particle-disintegrate"] [data-lv-fx-layer="particle-disintegrate"][data-on] { opacity: var(--lv-fx-in); }
  `,
  setup(el, ctx) {
    const img = el.tagName === 'IMG' ? el : el.querySelector('img');
    const host = el.tagName === 'IMG' ? el.parentElement : el;
    if (ctx.reduced || !img || !host) return () => {};
    const prevPos = host.style.position;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const cv = document.createElement('canvas');
    cv.setAttribute('data-lv-fx-layer', 'particle-disintegrate');
    cv.setAttribute('aria-hidden', 'true');
    host.append(cv);
    const g = cv.getContext('2d');
    const prevImgOpacity = img.style.opacity;
    let P = [], hi = null, w = 0, h = 0, cell = 4, dpr = 1, raf = 0, on = false, calm = 0, autoT = -1, autoOn = 0, last = 0, ready = false;
    const ptr = { x: -1e4, y: -1e4, vx: 0, vy: 0, in: false };
    const num = (p, d) => { const v = parseFloat(getComputedStyle(el).getPropertyValue(p)); return Number.isFinite(v) ? v : d; };

    const build = () => {
      if (!img.complete || !img.naturalWidth) return;
      const hr = host.getBoundingClientRect(), ir = img.getBoundingClientRect();
      w = Math.round(ir.width); h = Math.round(ir.height);
      if (!w || !h) return;
      dpr = Math.min(2, devicePixelRatio || 1);
      Object.assign(cv.style, { left: `${ir.left - hr.left - host.clientLeft}px`, top: `${ir.top - hr.top - host.clientTop}px`, width: `${w}px`, height: `${h}px`, borderRadius: getComputedStyle(img).borderRadius });
      cv.width = w * dpr; cv.height = h * dpr;
      const want = Math.max(300, Math.min(20000, num('--lv-pd-count', 4000)));
      cell = Math.max(2, Math.sqrt((w * h) / want));
      const cols = Math.floor(w / cell), rows = Math.floor(h / cell);
      // Sample the image the way it's drawn (object-fit: cover)
      const off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      const o = off.getContext('2d', { willReadFrequently: true });
      const s = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
      const fit = getComputedStyle(img).objectFit;
      if (fit === 'cover') o.drawImage(img, (cols - img.naturalWidth * s) / 2, (rows - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
      else o.drawImage(img, 0, 0, cols, rows);
      let data;
      try { data = o.getImageData(0, 0, cols, rows).data; } catch { return; } // cross-origin image without CORS
      // Sharp copy at screen resolution: particles are cut from this, so the photo never looks blurry
      hi = document.createElement('canvas'); hi.width = w * dpr; hi.height = h * dpr;
      const hg = hi.getContext('2d');
      if (fit === 'cover') { const k = Math.max(hi.width / img.naturalWidth, hi.height / img.naturalHeight); hg.drawImage(img, (hi.width - img.naturalWidth * k) / 2, (hi.height - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k); }
      else hg.drawImage(img, 0, 0, hi.width, hi.height);
      P = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        if (data[i + 3] < 20) continue;
        const hx = (x + 0.5) * cell, hy = (y + 0.5) * cell;
        P.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0 });
      }
      ready = true;
    };
    const setOn = (v) => {
      if (v === on) return;
      on = v;
      if (on) { cv.setAttribute('data-on', ''); img.style.opacity = '0'; }
      else { cv.removeAttribute('data-on'); img.style.opacity = prevImgOpacity; }
    };
    // The photo stays sharp: displaced particles leave a hole and fly off as their own piece of it
    const draw = () => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(hi, 0, 0);
      const moved = [], c = cell * dpr;
      for (const p of P) if (Math.abs(p.x - p.hx) + Math.abs(p.y - p.hy) > 2) { moved.push(p); g.clearRect((p.hx - cell / 2) * dpr, (p.hy - cell / 2) * dpr, c, c); }
      for (const p of moved) g.drawImage(hi, (p.hx - cell / 2) * dpr, (p.hy - cell / 2) * dpr, c, c, (p.x - cell / 2) * dpr, (p.y - cell / 2) * dpr, c, c);
    };
    const tick = (now) => {
      raf = 0;
      if (!ready || document.hidden) return;
      const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
      last = now;
      const R = num('--lv-pd-radius', 80) * Math.min(2, num('--lv-fx-strength', 1));
      // Optional ghost cursor (demo mode) sweeps across now and then
      if (num('--lv-pd-auto', 0) > 0 && !ptr.in) {
        autoT += dt;
        const ph = autoT % 5.5;
        autoOn = ph < 1.6;
        if (autoOn) { const t = ph / 1.6; ptr.vx = (w + 2 * R) / 1.6; ptr.vy = 0; ptr.x = -R + t * (w + 2 * R); ptr.y = h * (0.3 + 0.4 * Math.sin(t * Math.PI)); }
        else { ptr.x = ptr.y = -1e4; }
      }
      let energy = 0;
      const k = 1 - Math.exp(-dt * 7), damp = Math.exp(-dt * 4.5);
      for (const p of P) {
        const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / R) ** 2 * 2600;
          p.vx += ((dx / d) * f + ptr.vx * 0.35 + (Math.random() - 0.5) * 300) * dt;
          p.vy += ((dy / d) * f + ptr.vy * 0.35 - 260 + (Math.random() - 0.5) * 300) * dt;
        }
        p.vx = (p.vx + (p.hx - p.x) * k * 60) * damp; p.vy = (p.vy + (p.hy - p.y) * k * 60) * damp;
        p.x += p.vx * dt; p.y += p.vy * dt;
        energy += Math.abs(p.x - p.hx) + Math.abs(p.y - p.hy);
      }
      const busy = energy / Math.max(1, P.length) > 0.15;
      calm = busy || ptr.in || autoOn ? 0 : calm + dt;
      if (busy || ptr.in || autoOn) setOn(true);
      if (on) draw();
      if (calm > 0.35) { setOn(false); for (const p of P) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; } }
      // Keep running while something is moving, the cursor is over it, or demo mode is on
      if (on || ptr.in || num('--lv-pd-auto', 0) > 0) raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
    const onMove = (e) => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (ptr.in) { ptr.vx = (x - ptr.x) * 30; ptr.vy = (y - ptr.y) * 30; }
      Object.assign(ptr, { x, y, in: true });
      start();
    };
    const onLeave = () => { Object.assign(ptr, { x: -1e4, y: -1e4, vx: 0, vy: 0, in: false }); };
    const onLoad = () => { build(); start(); };
    if (img.complete) build(); else img.addEventListener('load', onLoad);
    const ro = new ResizeObserver(() => { build(); });
    ro.observe(img);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); else { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(host);
    start();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      img.removeEventListener('load', onLoad);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      cv.remove();
      img.style.opacity = prevImgOpacity;
      if (!img.getAttribute('style')) img.removeAttribute('style');
      host.style.position = prevPos;
      if (!host.getAttribute('style')) host.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="--lv-pd-auto:1;width:420px;max-width:100%;margin:0 auto">
    <img src="/lively/components/media/lion.jpg" alt="Lion" style="display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:14px">
  </div>`,
  source: 'reel: "Particle disintegration" (described in chat, no capture)',
  credits: [],
});
