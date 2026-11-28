// Hyperspace tunnel: the element's images line the four walls of a 3D tunnel and you fly down it.
// It cruises on its own; scrolling pushes you forward (or back), and the faster you scroll the more
// the walls stretch into warp streaks. Original code: CSS 3D planes (perspective + preserve-3d)
// placed on the walls, recycled from back to front as the camera passes them; speed comes from
// smoothed scroll velocity. The element's own children stay in place underneath the layer.
Lively.component({
  name: 'hyperspace-tunnel',
  label: 'Hyperspace tunnel',
  category: 'scroll',
  vibe: ['bold', 'techy'],
  example: 'turn these images into a hyperspace tunnel',
  match: /\b(hyper ?space(?: tunnel| jump)?|warp (?:speed|drive|tunnel)|(?:image|photo|media|picture) tunnel|tunnel of (?:images|photos|media|pictures)|fly (?:down|through|into) a tunnel|star ?wars jump)\b/,
  target: 'self',
  vars: {
    '--lv-tunnel-cruise': ['<number>', '1'],
    '--lv-tunnel-gap': ['<length>', '340px'],
  },
  css: `
    [data-lv-fx~="hyperspace-tunnel"] > [data-lv-fx-layer="hyperspace-tunnel"] {
      position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 2; border-radius: inherit;
      background: radial-gradient(circle at 50% 50%, #1a1440 0%, #050509 60%); perspective: 420px;
      opacity: var(--lv-fx-in);
    }
    [data-lv-fx~="hyperspace-tunnel"] [data-lv-tunnel-world] { position: absolute; left: 50%; top: 50%; transform-style: preserve-3d; }
    [data-lv-fx~="hyperspace-tunnel"] [data-lv-tunnel-tile] {
      position: absolute; left: 0; top: 0; background: center/cover no-repeat; border-radius: 6px; backface-visibility: hidden;
      box-shadow: 0 0 0 1px rgba(255,255,255,.08);
    }
    [data-lv-fx~="hyperspace-tunnel"] [data-lv-tunnel-glow] {
      position: absolute; inset: 0; background: radial-gradient(circle at 50% 50%, rgba(190,170,255,calc(.15 + var(--lv-tunnel-warp, 0) * .5)) 0%, transparent calc(14% + var(--lv-tunnel-warp, 0) * 18%));
      mix-blend-mode: screen;
    }
  `,
  setup(el, ctx) {
    const srcs = [...el.querySelectorAll('img')].map((i) => i.currentSrc || i.src).filter(Boolean);
    if (!srcs.length) return () => {};
    const prevPos = el.style.position;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const layer = document.createElement('div');
    layer.setAttribute('data-lv-fx-layer', 'hyperspace-tunnel');
    layer.setAttribute('aria-hidden', 'true');
    const world = document.createElement('div');
    world.setAttribute('data-lv-tunnel-world', '');
    const glow = document.createElement('div');
    glow.setAttribute('data-lv-tunnel-glow', '');
    layer.append(world, glow);
    el.append(layer);

    let box = el.parentElement;
    while (box && box !== document.body && box !== document.documentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) break;
      box = box.parentElement;
    }
    const win = !box || box === document.body || box === document.documentElement;
    const pos = () => (win ? scrollY : box.scrollTop);
    const RINGS = 7, T = [];
    let W = 0, H = 0, gap = 340, len = 0, cam = 0, vel = 0, warp = 0, lastY = pos(), last = 0, raf = 0, visible = true, n = 0;
    let cfg = { cruise: 1, str: 1, speed: 1 };
    // 4 walls x RINGS deep; each tile cycles through the images
    for (let r = 0; r < RINGS; r++) for (let w = 0; w < 4; w++) {
      const t = document.createElement('div');
      t.setAttribute('data-lv-tunnel-tile', '');
      t.style.backgroundImage = `url("${srcs[(r * 4 + w) % srcs.length]}")`;
      world.append(t);
      T.push({ t, wall: w, z: -r * 1 });
    }
    const measure = () => {
      W = el.clientWidth; H = el.clientHeight;
      gap = parseFloat(getComputedStyle(el).getPropertyValue('--lv-tunnel-gap')) || 340;
      len = gap * RINGS;
      for (const o of T) {
        const side = o.wall < 2;
        o.w = gap * 0.86; o.h = (side ? H : W) * 0.62;
        Object.assign(o.t.style, { width: `${o.w}px`, height: `${o.h}px`, marginLeft: `${-o.w / 2}px`, marginTop: `${-o.h / 2}px` });
      }
      T.forEach((o, i) => { o.z = -Math.floor(i / 4) * gap; });
    };
    const readCfg = () => {
      const cs = getComputedStyle(el), g = (p, d) => { const v = parseFloat(cs.getPropertyValue(p)); return Number.isFinite(v) ? v : d; };
      cfg = { cruise: g('--lv-tunnel-cruise', 1), str: g('--lv-fx-strength', 1), speed: Math.max(0.1, g('--lv-fx-speed', 1)) };
    };
    const place = () => {
      for (const o of T) {
        let z = o.z + cam;
        z = ((z % len) + len) % len - len + gap; // wrap into (-len+gap, gap]
        const stretch = 1 + warp * 3.2;
        const fade = Math.max(0, Math.min(1, (z + len) / (len * 0.55)));
        let tf;
        if (o.wall === 0) tf = `translate3d(${-W / 2}px,0,${z}px) rotateY(90deg) scaleX(${stretch})`;
        else if (o.wall === 1) tf = `translate3d(${W / 2}px,0,${z}px) rotateY(-90deg) scaleX(${stretch})`;
        else if (o.wall === 2) tf = `translate3d(0,${H / 2}px,${z}px) rotateX(90deg) scaleY(${stretch})`;
        else tf = `translate3d(0,${-H / 2}px,${z}px) rotateX(-90deg) scaleY(${stretch})`;
        o.t.style.transform = tf;
        o.t.style.opacity = fade.toFixed(3);
        o.t.style.filter = warp > 0.05 ? `brightness(${1 + warp * 0.8}) saturate(${1 + warp})` : '';
      }
      layer.style.setProperty('--lv-tunnel-warp', warp.toFixed(3));
    };
    const tick = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      if (n++ % 20 === 0) readCfg();
      const y = pos(), raw = dt > 0 ? (y - lastY) / dt : 0;
      lastY = y;
      vel += (raw - vel) * (1 - Math.exp(-dt * 6));
      const cruise = ctx.reduced ? 0 : (90 * cfg.cruise) / cfg.speed;
      const push = ctx.reduced ? 0 : vel * 2.2 * cfg.str;
      cam += (cruise + push) * dt;
      const wt = Math.min(1, Math.abs(push) / 3500);
      warp += (wt - warp) * (1 - Math.exp(-dt * (wt > warp ? 8 : 3)));
      place();
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible && !document.hidden) { last = 0; lastY = pos(); raf = requestAnimationFrame(tick); } };
    measure(); readCfg(); place();
    const ro = new ResizeObserver(() => { measure(); place(); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(el);
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', start);
      layer.remove();
      el.style.position = prevPos;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="height:400px;overflow-y:auto;border-radius:14px;background:#050509">
    <div style="height:1800px">
      <div data-demo-target style="position:sticky;top:0;height:400px;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px">
        ${['fjord', 'aurora', 'canyon', 'jellyfish', 'castle', 'waves', 'fox', 'storm', 'waterfall', 'coffee', 'valley', 'lion'].map((n) => `<img src="/lively/components/media/${n}.jpg" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:6px">`).join('')}
      </div>
    </div>
  </div>`,
  source: 'reel: "Hyperspace tunnel" (described in chat, no capture)',
  credits: [],
});
