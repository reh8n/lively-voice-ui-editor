// Sliding highlight pill: one soft pill glides behind whichever child of a nav / tab row / card grid is hovered or focused.
// Adapted from ibelick/motion-primitives/components/core/animated-background.tsx, MIT, (c) 2024 ibelick
// (the single shared indicator that travels between siblings). Rewritten as plain JS: the pill is measured
// against the hovered child and glides with a short springy ease; leaves (fades) when the pointer leaves.
Lively.component({
  name: 'sliding-highlight-pill',
  label: 'Sliding highlight pill',
  category: 'hover',
  vibe: ['premium', 'minimal'],
  example: 'add a sliding pill behind the hovered item',
  match: /\b(sliding (?:highlight |hover )?(?:pill|background|highlight)|(?:pill|highlight|background) (?:that )?(?:slides?|glides?|follows?) (?:between|behind|across)(?: the)? (?:\w+ )?(?:tabs|items|links|cards|menu items|buttons)|(?:highlight|pill) (?:that )?follows? (?:my |the )?(?:mouse|cursor|pointer) between)\b/,
  target: 'self',
  vars: {
    '--lv-pill-radius': ['<length>', '10px'],
    '--lv-pill-alpha': ['<number>', '0.16'],
  },
  css: `
    [data-lv-fx~="sliding-highlight-pill"] > [data-lv-fx-layer="sliding-highlight-pill"] {
      position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: -1; pointer-events: none;
      border-radius: var(--lv-pill-radius);
      background: color-mix(in srgb, var(--lv-fx-color) calc(100% * min(1, var(--lv-pill-alpha) * var(--lv-fx-strength))), transparent);
      opacity: calc(var(--lv-fx-in) * var(--lv-pill-o, 0));
      transform: translate(var(--lv-pill-x, 0px), var(--lv-pill-y, 0px));
      transition: opacity calc(.2s * var(--lv-fx-speed)) ease;
    }
    [data-lv-fx~="sliding-highlight-pill"] > [data-lv-fx-layer="sliding-highlight-pill"][data-live] {
      transition: transform calc(.3s * var(--lv-fx-speed)) cubic-bezier(.34, 1.25, .64, 1),
        width calc(.3s * var(--lv-fx-speed)) cubic-bezier(.34, 1.25, .64, 1),
        height calc(.3s * var(--lv-fx-speed)) cubic-bezier(.34, 1.25, .64, 1),
        opacity calc(.2s * var(--lv-fx-speed)) ease;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="sliding-highlight-pill"] > [data-lv-fx-layer="sliding-highlight-pill"][data-live] { transition: opacity .15s ease; }
    }
    [data-lv-fx~="sliding-highlight-pill"] > [data-lv-fx-layer="sliding-highlight-pill"][data-reduced][data-live] { transition: opacity .15s ease; }
  `,
  setup(el, ctx) {
    const cs = getComputedStyle(el);
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (cs.position === 'static') el.style.position = 'relative';
    if (cs.isolation === 'auto') el.style.isolation = 'isolate';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'sliding-highlight-pill');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    el.append(layer);

    let current = null, shown = false, hovering = false, raf = 0;
    const itemOf = (node) => {
      let n = node instanceof Element ? node : null;
      while (n && n.parentElement !== el) n = n.parentElement;
      return n && n !== layer ? n : null;
    };
    const place = (item, animate) => {
      current = item;
      const er = el.getBoundingClientRect(), r = item.getBoundingClientRect();
      const s = layer.style;
      // First appearance jumps straight to the item; later moves glide
      if (!animate) layer.removeAttribute('data-live');
      s.width = r.width + 'px';
      s.height = r.height + 'px';
      s.setProperty('--lv-pill-x', r.left - er.left - el.clientLeft + el.scrollLeft + 'px');
      s.setProperty('--lv-pill-y', r.top - er.top - el.clientTop + el.scrollTop + 'px');
      s.setProperty('--lv-pill-o', '1');
      if (!animate) { void layer.offsetWidth; layer.setAttribute('data-live', ''); }
      shown = true;
    };
    const show = (item) => { if (item) place(item, shown); };
    const hide = () => { shown = false; current = null; layer.style.setProperty('--lv-pill-o', '0'); };
    const keyboardItem = () => {
      const a = document.activeElement;
      return a && el.contains(a) && a.matches(':focus-visible') ? itemOf(a) : null;
    };
    const onOver = (e) => { hovering = true; show(itemOf(e.target)); };
    const onLeave = () => { hovering = false; const k = keyboardItem(); k ? show(k) : hide(); };
    const onFocusIn = (e) => { if (e.target.matches(':focus-visible')) show(itemOf(e.target)); };
    const onFocusOut = (e) => { if (!el.contains(e.relatedTarget) && !hovering) hide(); };
    const redo = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (current && current.isConnected) place(current, false); }); };

    el.addEventListener('pointerover', onOver);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('focusin', onFocusIn);
    el.addEventListener('focusout', onFocusOut);
    const ro = new ResizeObserver(redo);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointerover', onOver);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('focusin', onFocusIn);
      el.removeEventListener('focusout', onFocusOut);
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<nav data-demo-target style="display:flex;gap:4px;padding:6px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:#14141c;font:14px system-ui,sans-serif;width:max-content"><a href="#" style="padding:8px 14px;border-radius:10px;color:#e8e8f0;text-decoration:none">Overview</a><a href="#" style="padding:8px 14px;border-radius:10px;color:#e8e8f0;text-decoration:none">Pricing</a><a href="#" style="padding:8px 14px;border-radius:10px;color:#e8e8f0;text-decoration:none">Docs</a><a href="#" style="padding:8px 14px;border-radius:10px;color:#e8e8f0;text-decoration:none">Changelog</a></nav>`,
  source: 'library/scout/effects-scout-v2-2026-11-03.json (sliding-highlight-pill)',
  credits: [{ name: 'Motion-Primitives (animated-background)', url: 'https://github.com/ibelick/motion-primitives', license: 'MIT', use: 'adapted technique (shared indicator travelling between siblings)' }],
});
