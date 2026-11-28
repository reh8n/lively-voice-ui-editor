// 3D product flip: the element's images become the label of a 3D can. Scrolling spins it (it also
// turns slowly on its own) and halfway round the label swaps to the next image, with the change
// happening on the hidden back so it rolls into view. Original code: a CSS 3D cylinder of thin
// slices (rotateY + translateZ), each showing its strip of a label drawn on a canvas from the photo
// and the image's alt text; per-slice brightness fakes the lighting.
Lively.component({
  name: 'product-spin',
  label: '3D product flip',
  category: 'scroll',
  vibe: ['premium', 'bold', 'playful'],
  example: 'turn this into a 3d can that spins as I scroll',
  match: /\b(3[- ]?d (?:product|can|bottle) (?:flip|spin|turn)\w*|(?:product|can|bottle) (?:flip|spin|turn)s? (?:as|when|while|on) (?:i |you )?scroll\w*|(?:spinning|rotating) (?:3[- ]?d )?(?:can|soda can|product)|(?:turn|make) (?:it|this|the \w+) (?:into )?a (?:3[- ]?d )?(?:soda )?can|swap(?:s|ping)? (?:the )?labels? (?:mid|half)[- ]?(?:turn|way|spin))\b/,
  target: 'self',
  vars: {
    '--lv-can-turn': ['<number>', '0.5'],
    '--lv-can-idle': ['<number>', '14'],
  },
  css: `
    [data-lv-fx~="product-spin"] > :not([data-lv-fx-layer]) { visibility: hidden; }
    [data-lv-fx~="product-spin"] > [data-lv-fx-layer="product-spin"] {
      position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; perspective: 1000px; opacity: var(--lv-fx-in);
    }
    [data-lv-fx~="product-spin"] [data-lv-can] { position: relative; transform-style: preserve-3d; }
    [data-lv-fx~="product-spin"] [data-lv-can-slice] { position: absolute; left: 50%; top: 0; backface-visibility: hidden; }
    [data-lv-fx~="product-spin"] [data-lv-can-cap] {
      position: absolute; left: 50%; border-radius: 50%;
      background: radial-gradient(circle at 50% 50%, #9aa0ac 0 18%, #e9ecf2 19% 30%, #b8bdc8 31% 78%, #f4f6fa 79% 86%, #8d929d 87%);
    }
    [data-lv-fx~="product-spin"] [data-lv-can-shadow] { position: absolute; left: 50%; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,.55), transparent); }
  `,
  setup(el, ctx) {
    const imgs = [...el.querySelectorAll('img')];
    if (!imgs.length) return () => {};
    const prevPos = el.style.position;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const layer = document.createElement('div');
    layer.setAttribute('data-lv-fx-layer', 'product-spin');
    layer.setAttribute('aria-hidden', 'true');
    const can = document.createElement('div');
    can.setAttribute('data-lv-can', '');
    const shadow = document.createElement('div');
    shadow.setAttribute('data-lv-can-shadow', '');
    layer.append(can);
    el.append(layer);
    const N = 40, S = [];
    for (let i = 0; i < N; i++) { const s = document.createElement('div'); s.setAttribute('data-lv-can-slice', ''); can.append(s); S.push({ s, label: 0 }); }
    const top = document.createElement('div'), bot = document.createElement('div');
    top.setAttribute('data-lv-can-cap', ''); bot.setAttribute('data-lv-can-cap', '');
    can.append(top, bot, shadow);

    // Label art: the photo, a colour wash, the alt text as the flavour name (twice, so one copy always
    // faces you, centred on the front at 25%), metal rims top and bottom
    const labels = imgs.slice(0, 4).map(() => '');
    const draw = (img, i) => {
      const c = document.createElement('canvas'); c.width = 1200; c.height = 640;
      const g = c.getContext('2d');
      const s = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
      g.drawImage(img, (c.width - img.naturalWidth * s) / 2, (c.height - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
      const wash = g.createLinearGradient(0, 0, 0, c.height);
      wash.addColorStop(0, 'rgba(0,0,0,.05)'); wash.addColorStop(0.5, 'rgba(0,0,0,.45)'); wash.addColorStop(1, 'rgba(0,0,0,.1)');
      g.fillStyle = wash; g.fillRect(0, 0, c.width, c.height);
      const name = (img.alt || '').trim().toUpperCase();
      if (name) {
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '900 120px ui-sans-serif, system-ui, -apple-system, sans-serif';
        g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 18;
        for (const x of [c.width * 0.25, c.width * 0.75]) g.fillText(name, x, c.height * 0.52, c.width * 0.42);
      }
      const rim = g.createLinearGradient(0, 0, 0, 40);
      rim.addColorStop(0, '#f3f5f9'); rim.addColorStop(0.5, '#9ea3ae'); rim.addColorStop(1, '#d9dce3');
      g.shadowBlur = 0; g.fillStyle = rim; g.fillRect(0, 0, c.width, 34); g.fillRect(0, c.height - 34, c.width, 34);
      labels[i] = c.toDataURL('image/jpeg', 0.85);
    };
    const loaders = imgs.slice(0, 4).map((img, i) => new Promise((res) => {
      const go = () => { try { draw(img, i); } catch { labels[i] = img.currentSrc || img.src; } res(); };
      if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
    }));

    let r = 0, h = 0, sw = 0, rot = -20, lastY = 0, last = 0, raf = 0, visible = true, n = 0, cfg = { turn: 0.5, idle: 14, str: 1 };
    let box = el.parentElement;
    while (box && box !== document.body && box !== document.documentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) break;
      box = box.parentElement;
    }
    const win = !box || box === document.body || box === document.documentElement;
    const pos = () => (win ? scrollY : box.scrollTop);
    const measure = () => {
      const W = el.clientWidth, H = el.clientHeight;
      h = Math.min(H * 0.78, W * 1.2); r = h / 3.6; sw = (2 * Math.PI * r) / N + 0.6;
      Object.assign(can.style, { width: '0px', height: `${h}px`, marginTop: `${-h * 0.04}px` });
      S.forEach((o, i) => {
        Object.assign(o.s.style, { width: `${sw}px`, height: `${h}px`, marginLeft: `${-sw / 2}px`, backgroundSize: `${2 * Math.PI * r}px ${h}px`, backgroundRepeat: 'repeat-x', backgroundPosition: `${-(i / N + 0.25) * 2 * Math.PI * r + sw / 2}px 0`, transform: `rotateY(${(i * 360) / N}deg) translateZ(${r - 0.5}px)` });
      });
      for (const [cap, y, flip] of [[top, 0, 90], [bot, h, -90]]) Object.assign(cap.style, { width: `${2 * r}px`, height: `${2 * r}px`, marginLeft: `${-r}px`, top: `${y - r}px`, transform: `rotateX(${flip}deg)` });
      Object.assign(shadow.style, { width: `${2.6 * r}px`, height: `${2.6 * r}px`, marginLeft: `${-1.3 * r}px`, top: `${h - 1.3 * r + 6}px`, transform: 'rotateX(90deg) translateZ(-2px)' });
    };
    const readCfg = () => {
      const cs = getComputedStyle(el), g = (p, d) => { const v = parseFloat(cs.getPropertyValue(p)); return Number.isFinite(v) ? v : d; };
      cfg = { turn: g('--lv-can-turn', 0.5), idle: g('--lv-can-idle', 14), str: g('--lv-fx-strength', 1) };
    };
    const paint = () => {
      const half = Math.floor((rot + 90) / 180);
      const want = ((half % labels.length) + labels.length) % labels.length;
      S.forEach((o, i) => {
        const a = (((i * 360) / N + rot) * Math.PI) / 180, c = Math.cos(a);
        // Swap the label only on the slices hidden at the back
        if (c < -0.35 && o.label !== want) o.label = want;
        if (o.url !== labels[o.label]) { o.url = labels[o.label]; o.s.style.backgroundImage = o.url ? `url("${o.url}")` : ''; }
        const light = 0.42 + 0.68 * Math.max(0, Math.cos(a - 0.5)) + 0.25 * Math.pow(Math.max(0, Math.cos(a - 0.2)), 24);
        o.s.style.filter = `brightness(${light.toFixed(3)})`;
      });
      can.style.transform = `rotateX(-12deg) rotateY(${rot.toFixed(2)}deg)`;
    };
    const tick = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      if (n++ % 20 === 0) readCfg();
      const y = pos();
      rot += (y - lastY) * cfg.turn * cfg.str + (ctx.reduced ? 0 : cfg.idle * dt);
      lastY = y;
      paint();
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible && !document.hidden) { last = 0; lastY = pos(); raf = requestAnimationFrame(tick); } };
    measure(); readCfg();
    Promise.all(loaders).then(() => { S.forEach((o) => { o.label = 0; o.url = null; }); paint(); start(); });
    const ro = new ResizeObserver(() => { measure(); paint(); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(el);
    document.addEventListener('visibilitychange', start);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', start);
      layer.remove();
      el.style.position = prevPos;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="height:400px;overflow-y:auto;border-radius:14px;background:radial-gradient(80% 70% at 50% 40%,#2a1f4a,#09090d)">
    <div style="height:2200px">
      <div data-demo-target style="position:sticky;top:0;height:400px">
        <img src="/lively/components/media/strawberries.jpg" alt="Strawberry" style="width:120px">
        <img src="/lively/components/media/coffee.jpg" alt="Cold brew" style="width:120px">
      </div>
    </div>
  </div>`,
  source: 'reel: "3D product flip" (described in chat, no capture)',
  credits: [],
});
