// Ripple rings: concentric rings breathe outward around an element (logo, avatar, button) without touching its layout.
// Technique: an aria-hidden layer covering the element's box (z-index -1, behind its content); each ring is a bordered
// pill sized as 100% + gap + i*spacing, with --i driving size, opacity and animation-delay; scale 1 -> 0.9 -> 1.
// Void elements (img, input) cannot hold children, so the layer goes in front of them as an absolutely positioned
// sibling at its static position. Ring/delay scheme follows Magic UI's Ripple (MIT); code is original.
Lively.component({
  name: 'ripple-rings',
  label: 'Ripple rings',
  category: 'background',
  vibe: ['calm', 'techy'],
  example: 'put ripple rings behind the logo',
  match: /\b(ripple rings?|concentric (?:rings|circles)|sonar rings?|expanding rings?|rings? (?:radiat\w*|rippl\w*|pulsing)(?: out)?(?: from| around| behind)?)\b/,
  target: 'self',
  vars: {
    '--lv-ripple-rings': ['<number>', '6'],
    '--lv-ripple-gap': ['<length>', '24px'],
    '--lv-ripple-spacing': ['<length>', '28px'],
  },
  css: `
    @keyframes lv-ripple-breathe { 0%, 100% { transform: translate(-50%, -50%) scale(1); } 50% { transform: translate(-50%, -50%) scale(.9); } }
    [data-lv-fx~="ripple-rings"] > [data-lv-fx-layer="ripple-rings"], [data-lv-fx-layer="ripple-rings"][data-sibling] {
      position: absolute; inset: 0; z-index: -1; pointer-events: none; border-radius: inherit;
    }
    [data-lv-fx-layer="ripple-rings"][data-sibling] { inset: auto; z-index: 0; }
    [data-lv-fx-layer="ripple-rings"] > i {
      position: absolute; left: 50%; top: 50%; border-radius: 999px; box-sizing: border-box;
      width: calc(100% + var(--lv-ripple-gap) + var(--i) * var(--lv-ripple-spacing));
      height: calc(100% + var(--lv-ripple-gap) + var(--i) * var(--lv-ripple-spacing));
      min-width: calc(var(--lv-ripple-gap) + var(--i) * var(--lv-ripple-spacing));
      min-height: calc(var(--lv-ripple-gap) + var(--i) * var(--lv-ripple-spacing));
      border: 1.5px solid var(--lv-fx-color);
      background: color-mix(in srgb, var(--lv-fx-color) 6%, transparent);
      opacity: calc(var(--lv-fx-in) * min(1, var(--lv-fx-strength)) * clamp(0, var(--lv-ripple-rings) - var(--i), 1) * (.55 - var(--i) * .08));
      transform: translate(-50%, -50%);
      animation: lv-ripple-breathe calc(2.4s * var(--lv-fx-speed)) ease-in-out infinite;
      animation-delay: calc(var(--i) * .2s * var(--lv-fx-speed));
    }
    [data-lv-fx-layer="ripple-rings"][data-reduced] > i { animation: none; }
    @media (prefers-reduced-motion: reduce) { [data-lv-fx-layer="ripple-rings"] > i { animation: none; } }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'ripple-rings');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    for (let i = 0; i < 10; i++) {
      const ring = document.createElement('i');
      ring.style.setProperty('--i', i);
      layer.append(ring);
    }
    const isVoid = /^(IMG|INPUT|VIDEO|CANVAS|SVG|HR|BR|TEXTAREA|SELECT)$/i.test(el.tagName);
    let ro = null;
    if (isVoid) {
      // sits at the element's static position; sized to match it
      layer.setAttribute('data-sibling', '');
      const fit = () => {
        const cs = getComputedStyle(el);
        layer.style.width = el.offsetWidth + 'px';
        layer.style.height = el.offsetHeight + 'px';
        layer.style.margin = `${cs.marginTop} 0 0 ${cs.marginLeft}`;
        layer.style.borderRadius = cs.borderRadius;
      };
      el.before(layer);
      fit();
      ro = new ResizeObserver(fit);
      ro.observe(el);
    } else {
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.style.isolation = 'isolate';
      el.prepend(layer);
    }
    return () => {
      if (ro) ro.disconnect();
      layer.remove();
      el.style.position = prev.position;
      el.style.isolation = prev.isolation;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="display:flex;justify-content:center;padding:90px 0"><div data-demo-target style="width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#8b6cff,#4fd1c5);display:grid;place-items:center;color:#fff;font:700 24px system-ui,sans-serif">L</div></div>`,
  source: 'github.com/magicuidesign/magicui — ripple',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (Ripple ring sizing and delay); original code' }],
});
