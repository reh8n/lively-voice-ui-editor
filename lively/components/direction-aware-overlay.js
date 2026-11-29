// Direction-aware overlay: a colour wash slides into a card from the edge the pointer entered and leaves through the edge it exits.
// Adapted from unovue/inspira-ui/app/components/inspira/ui/direction-aware-hover/DirectionAwareHover.vue, MIT, (c) 2024-2026 rahulv.dev
// (entry/exit edge from pointer position, overlay slid in from that side). Edge test and clipping here are original.
Lively.component({
  name: 'direction-aware-overlay',
  label: 'Direction-aware overlay',
  category: 'hover',
  vibe: ['playful', 'premium'],
  example: 'make a colour wash slide in from the side my mouse entered',
  match: /\b(direction[- ]aware(?: \w+)?|(?:wash|overlay|colou?r)(?: that)? slides? in from (?:the |whichever )?(?:side|edge)\w*(?: \w+){0,4}|(?:overlay|wash) slides in from where (?:my )?(?:mouse|cursor|pointer) (?:came|entered)(?: from)?|(?:card|hover) (?:that )?knows? which (?:side|edge) i (?:entered|came from))\b/,
  target: 'self',
  vars: {
    '--lv-dao-alpha': ['<number>', '0.55'],
  },
  css: `
    [data-lv-fx~="direction-aware-overlay"] > [data-lv-fx-layer="direction-aware-overlay"] {
      position: absolute; inset: 0; z-index: 1; overflow: hidden; border-radius: inherit; pointer-events: none;
      opacity: var(--lv-fx-in);
    }
    [data-lv-fx~="direction-aware-overlay"] > [data-lv-fx-layer="direction-aware-overlay"] > span {
      position: absolute; inset: 0; display: block;
      background: linear-gradient(135deg,
        color-mix(in srgb, var(--lv-fx-color) calc(100% * min(1, var(--lv-dao-alpha) * var(--lv-fx-strength))), transparent),
        color-mix(in srgb, var(--lv-fx-color) calc(55% * min(1, var(--lv-dao-alpha) * var(--lv-fx-strength))), transparent));
      transform: translate(-101%, 0);
      transition: transform calc(.3s * var(--lv-fx-speed)) cubic-bezier(.4, 0, .2, 1);
    }
    [data-lv-fx~="direction-aware-overlay"] > [data-lv-fx-layer="direction-aware-overlay"][data-reduced] > span {
      transform: none; opacity: 0; transition: opacity .2s ease;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="direction-aware-overlay"] > [data-lv-fx-layer="direction-aware-overlay"] > span { transform: none; opacity: 0; transition: opacity .2s ease; }
    }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'direction-aware-overlay');
    layer.setAttribute('aria-hidden', 'true');
    const panel = document.createElement('span');
    layer.append(panel);
    const reduced = ctx.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) layer.setAttribute('data-reduced', '');
    el.append(layer);

    const OFF = { top: '0, -101%', right: '101%, 0', bottom: '0, 101%', left: '-101%, 0' };
    // Which edge is the pointer nearest to, measured relative to the card's own proportions
    const edgeAt = (e) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / (r.width || 1) - 0.5;
      const ny = (e.clientY - r.top) / (r.height || 1) - 0.5;
      return Math.abs(nx) > Math.abs(ny) ? (nx < 0 ? 'left' : 'right') : ny < 0 ? 'top' : 'bottom';
    };
    const slide = (edge, open) => {
      if (reduced) { panel.style.opacity = open ? '1' : '0'; return; }
      if (open) {
        panel.style.transition = 'none';
        panel.style.transform = `translate(${OFF[edge]})`;
        void panel.offsetWidth;
        panel.style.transition = '';
        panel.style.transform = 'translate(0, 0)';
      } else {
        panel.style.transform = `translate(${OFF[edge]})`;
      }
    };
    const onEnter = (e) => slide(edgeAt(e), true);
    const onLeave = (e) => slide(edgeAt(e), false);
    const onFocusIn = (e) => { if (e.target.matches(':focus-visible')) slide('left', true); };
    const onFocusOut = (e) => { if (!el.contains(e.relatedTarget)) slide('left', false); };
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('focusin', onFocusIn);
    el.addEventListener('focusout', onFocusOut);
    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('focusin', onFocusIn);
      el.removeEventListener('focusout', onFocusOut);
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="width:260px;height:170px;border-radius:16px;overflow:hidden;position:relative;background:linear-gradient(180deg,transparent 35%,#000c),url(/lively/components/media/aurora.jpg) center/cover;border:1px solid rgba(255,255,255,.1);color:#e8e8f0;font:14px/1.5 system-ui,sans-serif;display:flex;flex-direction:column;justify-content:flex-end;padding:18px;box-sizing:border-box"><div style="font-weight:600;font-size:17px">Northern lights</div><div style="opacity:.65">Hover from any edge.</div></div>`,
  source: 'library/scout/effects-scout-v2-2026-11-03.json (direction-aware-overlay)',
  credits: [{ name: 'Inspira UI (DirectionAwareHover)', url: 'https://github.com/unovue/inspira-ui', license: 'MIT', use: 'adapted technique (entry/exit edge from pointer position)' }],
});
