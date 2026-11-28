// Ripple: a translucent circle in --lv-fx-color expands from the press point and fades.
// Technique: ripples live in a clipping layer span (overflow hidden, inherited radius) so the element's own
// overflow is untouched; each ripple is removed on animationend. Original code; timing estimated from
// library/scout/effects-scout-2026-11-03.json (ripple-press).
Lively.component({
  name: 'ripple-press',
  label: 'Ripple',
  category: 'feedback',
  vibe: ['playful', 'minimal'],
  example: 'add a ripple on click',
  match: /\b(ripples?(?: (?:on|when|effect)\w*(?: (?:click|press|tap)\w*)?)?|(?:material|click|tap) ripples?|material ripple|click splash|tap feedback)\b/,
  target: 'self',
  vars: {
    '--lv-ripple-alpha': ['<number>', '0.35'],
  },
  css: `
    @keyframes lv-ripple-out { from { transform: translate(-50%, -50%) scale(0); opacity: 1; } to { transform: translate(-50%, -50%) scale(1); opacity: 0; } }
    @keyframes lv-ripple-fade { from { opacity: 1; } to { opacity: 0; } }
    [data-lv-fx~="ripple-press"] > [data-lv-fx-layer="ripple-press"] {
      position: absolute; inset: 0; border-radius: inherit; overflow: hidden; pointer-events: none; z-index: 1;
    }
    [data-lv-fx~="ripple-press"] > [data-lv-fx-layer="ripple-press"] > span {
      position: absolute; border-radius: 50%; pointer-events: none;
      background: color-mix(in srgb, var(--lv-fx-color) calc(100% * min(1, var(--lv-ripple-alpha) * var(--lv-fx-strength) * var(--lv-fx-in))), transparent);
      transform: translate(-50%, -50%) scale(0);
      animation: lv-ripple-out calc(0.55s * var(--lv-fx-speed)) cubic-bezier(.4, 0, .2, 1) forwards;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="ripple-press"] > [data-lv-fx-layer="ripple-press"] > span {
        transform: translate(-50%, -50%) scale(1); animation-name: lv-ripple-fade;
        background: color-mix(in srgb, var(--lv-fx-color) calc(100% * min(1, var(--lv-ripple-alpha) * .5 * var(--lv-fx-in))), transparent);
      }
    }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'ripple-press');
    layer.setAttribute('aria-hidden', 'true');
    el.append(layer);
    const ripple = (x, y) => {
      const r = el.getBoundingClientRect();
      const px = x - r.left, py = y - r.top;
      const reach = Math.hypot(Math.max(px, r.width - px), Math.max(py, r.height - py));
      const s = document.createElement('span');
      s.style.cssText = `left:${px}px;top:${py}px;width:${reach * 2}px;height:${reach * 2}px`;
      layer.append(s);
    };
    const down = (e) => { if (e.button === 0 && !layer.contains(e.target)) ripple(e.clientX, e.clientY); };
    const key = (e) => {
      if (e.repeat || e.target !== el || (e.key !== 'Enter' && e.key !== ' ')) return;
      const r = el.getBoundingClientRect();
      ripple(r.left + r.width / 2, r.top + r.height / 2);
    };
    const done = (e) => { if (e.target.parentNode === layer) e.target.remove(); };
    el.addEventListener('pointerdown', down);
    el.addEventListener('keydown', key);
    layer.addEventListener('animationend', done);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('keydown', key);
      layer.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<button data-demo-target style="padding:14px 32px;border:0;border-radius:12px;background:#2a2a38;color:#e8e8f0;font:600 15px system-ui,sans-serif;cursor:pointer">Press me</button>`,
  source: 'web research — library/scout/effects-scout-2026-11-03.json',
  credits: [],
});
