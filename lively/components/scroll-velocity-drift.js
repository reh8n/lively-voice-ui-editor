/* Adapted from magicuidesign/magicui/apps/www/registry/magicui/scroll-based-velocity.tsx, MIT, (c) Magic UI.
   Technique only: base drift speed plus a factor from smoothed scroll velocity (sign flips direction, capped at 5x).
   Rewritten as a vanilla rAF loop over a duplicated, aria-hidden track. */
Lively.component({
  name: 'scroll-velocity-drift',
  label: 'Scroll velocity drift',
  category: 'scroll',
  vibe: ['bold', 'techy'],
  example: 'make the headline drift sideways as I scroll',
  match: /\b(velocity (?:marquee|drift)|scroll[- ]velocity (?:drift|text|marquee)|(?:text|headline|words?|title)s? (?:drifts?|speeds? up|moves? sideways|slides? sideways) (?:sideways )?(?:when|as|while|with) (?:i |you )?scroll\w*|drift(?:s|ing)? sideways(?: (?:when|as|while|with) (?:i |you )?scroll\w*)?|scroll[- ]driven (?:moving|drifting) (?:headline|text))\b/,
  target: 'self',
  vars: {
    '--lv-drift-speed': ['<number>', '5'],
    '--lv-drift-gap': ['<length>', '64px'],
    '--lv-drift-sens': ['<number>', '1'],
  },
  css: `
    [data-lv-fx~="scroll-velocity-drift"] { overflow: clip; contain: inline-size; }
    [data-lv-fx~="scroll-velocity-drift"] > [data-lv-fx-layer="scroll-velocity-drift"] { display: block; width: max-content; white-space: nowrap; will-change: transform; }
    [data-lv-fx~="scroll-velocity-drift"] [data-lv-fx-layer="scroll-velocity-drift-set"] { display: inline-block; vertical-align: top; padding-inline-end: var(--lv-drift-gap); }
  `,
  setup(el, ctx) {
    const original = [...el.childNodes];
    if (ctx.reduced || !original.length) return () => {}; // static: content stays put
    const prev = [el.style.getPropertyValue('overflow'), el.style.getPropertyPriority('overflow')];
    el.style.overflow = 'clip';
    const track = document.createElement('div');
    track.setAttribute('data-lv-fx-layer', 'scroll-velocity-drift');
    const set = document.createElement('span');
    set.setAttribute('data-lv-fx-layer', 'scroll-velocity-drift-set');
    set.append(...original);
    track.append(set);
    el.append(track);
    let copies = 0, setW = 1, x = 0, vel = 0, dir = 1, raf = 0, visible = true, lastY = scrollY, last = 0, n = 0;
    let cfg = { base: 5, strength: 1, speed: 1, inn: 1, sens: 1 };
    const readCfg = () => {
      const cs = getComputedStyle(el), g = (p, d) => (parseFloat(cs.getPropertyValue(p)) || d);
      cfg = { base: g('--lv-drift-speed', 5), strength: g('--lv-fx-strength', 1), speed: Math.max(0.1, g('--lv-fx-speed', 1)), inn: g('--lv-fx-in', 1), sens: g('--lv-drift-sens', 1) };
    };
    const measure = () => {
      setW = set.getBoundingClientRect().width || 1;
      const need = Math.min(24, Math.ceil(el.clientWidth / setW) + 1);
      while (copies < need) {
        const c = set.cloneNode(true);
        c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((i) => i.removeAttribute('id'));
        c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', '');
        track.append(c); copies++;
      }
      while (copies > need) { track.lastChild.remove(); copies--; }
    };
    const tick = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const y = scrollY, raw = dt > 0 ? (y - lastY) / dt : 0;
      lastY = y;
      vel += (raw - vel) * (1 - Math.exp(-dt * 8)); // smoothing toward the real scroll speed
      if (n++ % 15 === 0) readCfg();
      if (Math.abs(vel) > 40) dir = vel > 0 ? 1 : -1;
      const factor = Math.min(5, (Math.abs(vel) / 1000) * 5 * cfg.sens * cfg.strength);
      const pps = ((setW * cfg.base) / 100) * (1 + factor) * cfg.inn / cfg.speed;
      x = (x - dir * pps * dt) % setW;
      if (x > 0) x -= setW;
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible && !document.hidden) { last = 0; lastY = scrollY; raf = requestAnimationFrame(tick); } };
    measure(); readCfg();
    const ro = new ResizeObserver(() => { measure(); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(el);
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', start);
      el.replaceChildren(...original);
      if (prev[0]) el.style.setProperty('overflow', ...prev); else el.style.removeProperty('overflow');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:100%;padding:18px 0;border-radius:12px;background:#12121c;color:#f1f0ff;font:800 54px/1 system-ui,sans-serif;letter-spacing:-.02em;white-space:nowrap">Keep scrolling, keep moving</div>`,
  source: 'github.com/magicuidesign/magicui — scroll-based-velocity (ScrollVelocity)',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'scroll-velocity marquee technique (velocity factor capped at 5x, direction flip)' }],
});
