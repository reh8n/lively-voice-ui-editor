/* Adapted from magicuidesign/magicui/registry/magicui/marquee.tsx, MIT, (c) Magic UI.
   Technique only: duplicated track + CSS translate keyframe + pause on hover. Rewritten as vanilla JS. */
Lively.component({
  name: 'edge-marquee',
  label: 'Marquee',
  category: 'background',
  vibe: ['minimal', 'calm', 'premium'],
  example: 'make the logos scroll',
  match: /\b(marquee|scroll(?:ing)? (?:sideways|horizontally)|infinite scroll(?:ing)? (?:row|logos)|ticker|carousel that loops|make (?:it|them|the logos) scroll)\b/,
  target: 'self',
  vars: {
    '--lv-marquee-speed': ['<number>', '35'],
    '--lv-marquee-gap': ['<length>', '48px'],
    '--lv-marquee-fade': ['<length>', '96px'],
  },
  css: `
    [data-lv-fx~="edge-marquee"] {
      overflow: clip;
      contain: inline-size; /* the track must not widen the container (grid/flex parents would feed back) */
      -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 calc(var(--lv-marquee-fade) * var(--lv-fx-in)), #000 calc(100% - var(--lv-marquee-fade) * var(--lv-fx-in)), transparent 100%);
      mask-image: linear-gradient(90deg, transparent 0, #000 calc(var(--lv-marquee-fade) * var(--lv-fx-in)), #000 calc(100% - var(--lv-marquee-fade) * var(--lv-fx-in)), transparent 100%);
    }
    [data-lv-fx~="edge-marquee"] > [data-lv-fx-layer="edge-marquee"] {
      display: flex; flex-wrap: nowrap; align-items: center; width: max-content;
      gap: var(--lv-marquee-gap);
      animation: lv-edge-marquee calc(var(--lv-mq-shift, 1000) / max(var(--lv-marquee-speed), 1) * var(--lv-fx-speed) * 1s) linear infinite;
      will-change: transform;
    }
    [data-lv-fx~="edge-marquee"] > [data-lv-fx-layer="edge-marquee"] > * { flex-shrink: 0; }
    [data-lv-fx~="edge-marquee"]:hover > [data-lv-fx-layer="edge-marquee"] { animation-play-state: paused; }
    @keyframes lv-edge-marquee { to { transform: translateX(calc(var(--lv-mq-shift, 1000) * -1px)); } }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="edge-marquee"] > [data-lv-fx-layer="edge-marquee"] { animation: none; }
    }
  `,
  setup(el, ctx) {
    if (ctx.reduced) return () => {}; // static: items stay put, edge fade stays (CSS mask)
    const original = [...el.childNodes];
    // Restore only what we change: Lively edits other inline props while the effect is on
    const prevOverflow = [el.style.getPropertyValue('overflow'), el.style.getPropertyPriority('overflow')];
    el.style.overflow = 'clip';
    const track = document.createElement('div');
    track.setAttribute('data-lv-fx-layer', 'edge-marquee');
    const items = original.filter((n) => n.nodeType === 1);
    track.append(...original);
    el.append(track);
    let copies = 0;
    const clone = () => items.map((n) => {
      const c = n.cloneNode(true);
      c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
      c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', '');
      return c;
    });
    const measure = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const setW = (track.scrollWidth + gap) / (1 + copies); // one set plus its trailing gap
      if (!items.length || setW <= gap) return;
      const need = Math.min(24, Math.max(1, Math.ceil((2 * el.clientWidth) / setW))); // clone sets so total >= 2x container
      while (copies < need) { track.append(...clone()); copies++; }
      while (copies > need) { for (let i = 0; i < items.length; i++) track.lastChild.remove(); copies--; }
      track.style.setProperty('--lv-mq-shift', String(Math.round((track.scrollWidth + gap) / (1 + copies) * 100) / 100));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      el.replaceChildren(...original);
      if (prevOverflow[0]) el.style.setProperty('overflow', ...prevOverflow); else el.style.removeProperty('overflow');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div data-demo-target style="padding:28px 0;border-radius:12px;background:#12121c;display:flex;gap:48px;align-items:center;width:100%">
    ${['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark Co', 'Wayne Ltd'].map((n) => `<span style="flex:none;padding:10px 22px;border-radius:999px;border:1px solid #2c2c42;background:#1a1a2a;color:#c9c9e0;font:600 15px system-ui,sans-serif;white-space:nowrap">${n}</span>`).join('')}
  </div>`,
  source: 'stripe.com — library/specs/stripe.md#3',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'marquee technique (duplicated track, translate keyframe, pause on hover)' }],
});
