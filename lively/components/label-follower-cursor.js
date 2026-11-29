// Label follower cursor: inside this element the pointer becomes a small pill with a word ("View") that pops in and follows it.
// Technique: fixed pointer-events:none pill, text drawn by ::before content from --lv-cursor-label (a setting, not page content),
// position lerped in rAF while the pointer is inside. Behaviour from library/scout/effects-scout-v2-2026-11-03.json; code is original.
Lively.component({
  name: 'label-follower-cursor',
  label: 'Label cursor',
  category: 'cursor',
  vibe: ['premium', 'minimal'],
  example: 'show a cursor label that follows the mouse',
  match: /\b(cursor labels?(?: (?:that |which )?follows? (?:the |my )?(?:cursor|mouse|pointer))?|labels? (?:next to|beside|on) (?:the |my )?(?:cursor|mouse|pointer)|(?:custom )?cursor with (?:a )?(?:text|label|word)|follow the mouse with (?:a )?(?:little )?label|labels? that follows? (?:the |my )?(?:cursor|mouse|pointer)|drag label|cursor pill)\b/,
  target: 'self',
  vars: {
    '--lv-cursor-label': ['<string>', '"View"'],
    '--lv-lcursor-lag': ['<number>', '0.3'],
    '--lv-lcursor-size': ['<length>', '13px'],
  },
  css: `
    [data-lv-fx~="label-follower-cursor"][data-lv-cur], [data-lv-fx~="label-follower-cursor"][data-lv-cur] * { cursor: none !important; }
    [data-lv-fx~="label-follower-cursor"] > [data-lv-fx-layer="label-follower-cursor"] {
      position: fixed; left: 0; top: 0; z-index: 2147483000; pointer-events: none; will-change: transform;
      padding: .7em 1.15em; border-radius: 999px; white-space: nowrap;
      background: var(--lv-fx-color); color: #fff; font: 600 var(--lv-lcursor-size)/1 system-ui, sans-serif;
      box-shadow: 0 6px 20px rgb(0 0 0 / .3);
      opacity: 0; scale: calc(.6 * min(1, var(--lv-fx-strength))); 
      transition: opacity calc(.2s * var(--lv-fx-speed)) ease-out, scale calc(.2s * var(--lv-fx-speed)) cubic-bezier(.34,1.56,.64,1);
    }
    [data-lv-fx~="label-follower-cursor"] > [data-lv-fx-layer="label-follower-cursor"]::before { content: var(--lv-cursor-label, "View"); }
    [data-lv-fx~="label-follower-cursor"] > [data-lv-fx-layer="label-follower-cursor"][data-on] {
      opacity: var(--lv-fx-in); scale: calc(.6 + .4 * var(--lv-fx-in));
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="label-follower-cursor"] > [data-lv-fx-layer="label-follower-cursor"] { transition: none; scale: 1; }
    }
  `,
  setup(el, ctx) {
    if (!matchMedia('(pointer: fine)').matches) return () => {};
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'label-follower-cursor');
    layer.setAttribute('aria-hidden', 'true');
    el.append(layer);
    el.setAttribute('data-lv-cur', '');
    let tx = 0, ty = 0, x = 0, y = 0, k = 0.3, raf = 0;
    const paint = () => { layer.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`; };
    const tick = () => {
      x += (tx - x) * k; y += (ty - y) * k;
      paint();
      raf = requestAnimationFrame(tick);
    };
    const move = (e) => {
      tx = e.clientX; ty = e.clientY;
      if (ctx.reduced) { x = tx; y = ty; paint(); }
    };
    const enter = (e) => {
      const lag = parseFloat(getComputedStyle(layer).getPropertyValue('--lv-lcursor-lag'));
      k = ctx.reduced ? 1 : Math.min(1, Math.max(0.03, Number.isFinite(lag) ? lag : 0.3));
      move(e); x = tx; y = ty; paint();
      layer.setAttribute('data-on', '');
      if (!ctx.reduced && !raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { layer.removeAttribute('data-on'); cancelAnimationFrame(raf); raf = 0; };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
      layer.remove();
      el.removeAttribute('data-lv-cur');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:420px;height:200px;border-radius:20px;background:linear-gradient(180deg,#0006,#000a),url(/lively/components/media/castle.jpg) center/cover;color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;display:grid;place-items:center;text-align:center"><div><div style="font-weight:600;font-size:18px">Project card</div><div style="opacity:.65">Hover: the cursor turns into a pill.</div></div></div>`,
  source: 'Magic UI pointer / Motion-Primitives cursor (behaviour) — library/scout/effects-scout-v2-2026-11-03.json#label-follower-cursor',
  credits: [{ name: 'Magic UI pointer, Motion-Primitives cursor', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'behaviour reference; no code copied' }],
});
