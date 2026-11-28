// Blend cursor: a lagging ring that grows into a filled disc over links/buttons and inverts what's beneath it.
// Technique: fixed pointer-events:none layer, mix-blend-mode: difference, lerped in rAF (only while the pointer is inside).
// Behaviour from library/specs/cuberto.md (component 1); code is original. The native cursor stays visible.
Lively.component({
  name: 'blend-cursor',
  label: 'Blend cursor',
  category: 'cursor',
  vibe: ['minimal', 'premium', 'techy'],
  example: 'add a custom cursor',
  match: /\b(custom cursor|blend cursor|cursor that inverts|fancy cursor|inverting cursor)\b/,
  target: 'self',
  vars: {
    '--lv-bcursor-size': ['<length>', '40px'],
    '--lv-bcursor-lerp': ['<number>', '0.2'],
  },
  css: `
    [data-lv-fx~="blend-cursor"] > [data-lv-fx-layer="blend-cursor"] {
      --lv-bc-s: .4; --lv-bc-fill: 0;
      position: fixed; left: 0; top: 0; z-index: 2147483000; pointer-events: none;
      width: var(--lv-bcursor-size); height: var(--lv-bcursor-size); box-sizing: border-box;
      border-radius: 50%; mix-blend-mode: difference; will-change: transform;
      border: calc(1.5px / max(var(--lv-bc-s), .1)) solid #fff;
      background: rgb(255 255 255 / var(--lv-bc-fill));
      opacity: 0; transition: opacity .2s;
    }
    [data-lv-fx~="blend-cursor"] > [data-lv-fx-layer="blend-cursor"][data-on] {
      opacity: calc(var(--lv-fx-in) * min(1, var(--lv-fx-strength)));
    }
  `,
  setup(el, ctx) {
    if (!matchMedia('(pointer: fine)').matches) return () => {};
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'blend-cursor');
    layer.setAttribute('aria-hidden', 'true');
    el.append(layer);
    const HOT = 'a,button,[role="button"],summary,label,input,select,textarea,[data-hot]';
    let tx = 0, ty = 0, x = 0, y = 0, s = 0.4, ts = 0.4, f = 0, tf = 0, raf = 0, k = 0.2;
    const paint = () => {
      layer.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${s})`;
      layer.style.setProperty('--lv-bc-s', s);
      layer.style.setProperty('--lv-bc-fill', f);
    };
    const tick = () => {
      x += (tx - x) * k; y += (ty - y) * k;
      s += (ts - s) * k; f += (tf - f) * k;
      paint();
      raf = requestAnimationFrame(tick);
    };
    const move = (e) => {
      tx = e.clientX; ty = e.clientY;
      const hot = !!(e.target.closest && e.target.closest(HOT) && el.contains(e.target.closest(HOT)));
      ts = hot ? 1 : 0.4; tf = hot ? 1 : 0;
      if (ctx.reduced) { x = tx; y = ty; s = ts; f = tf; paint(); }
    };
    const enter = (e) => {
      const cs = getComputedStyle(layer);
      k = ctx.reduced ? 1 : Math.min(1, Math.max(0.03, parseFloat(cs.getPropertyValue('--lv-bcursor-lerp')) || 0.2));
      move(e); x = tx; y = ty; s = ts; f = tf; paint();
      layer.setAttribute('data-on', '');
      if (!ctx.reduced && !raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => {
      layer.removeAttribute('data-on');
      cancelAnimationFrame(raf); raf = 0;
    };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
      layer.remove();
    };
  },
  demo: `<div data-demo-target style="width:420px;padding:32px;border-radius:20px;background:#14141c;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;text-align:center"><div style="font-weight:600;font-size:18px;margin-bottom:6px">Move around here</div><div style="opacity:.65;margin-bottom:18px">The ring grows into a disc over links and buttons.</div><a href="#" onclick="return false" style="display:inline-block;padding:10px 20px;border-radius:999px;background:#fff;color:#111;text-decoration:none;font-weight:600;margin-right:8px">View projects</a><button style="padding:10px 20px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:transparent;color:inherit;font:inherit">Get in touch</button></div>`,
  source: 'cuberto.com — library/specs/cuberto.md#1',
  credits: [],
});
