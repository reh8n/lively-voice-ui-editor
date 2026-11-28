// Slide-cover arrow: on hover a coloured panel sweeps across the button carrying an arrow, while the label slides out the other way.
// Adapted from codse/animata/animata/button/arrow-button.tsx, MIT, (c) Animata
// (cover translateX(-100%) -> 0 while the label goes to +100%, 300ms ease-in-out). Layers, clipping and label wrapper here are original.
Lively.component({
  name: 'slide-cover-arrow',
  label: 'Slide-cover arrow',
  category: 'hover',
  vibe: ['bold', 'playful'],
  example: 'swipe in an arrow on hover',
  match: /\b(swipe in an? arrow|(?:swipe|slide|sweep)s? (?:in )?(?:an? )?arrow(?: (?:over|across|in))?|(?:button|cta) fills? from the left with an? arrow|text slides? away and an? arrow appears?|sweep cover(?: hover)?|slide[- ]cover arrow)\b/,
  target: 'self',
  vars: {
    '--lv-sca-dir': ['<number>', '-1'],
    '--lv-sca-ink': ['<color>', '#ffffff'],
  },
  css: `
    [data-lv-fx~="slide-cover-arrow"] > [data-lv-fx-layer="slide-cover-arrow"] {
      position: absolute; inset: 0; z-index: 1; overflow: hidden; border-radius: inherit; pointer-events: none;
      opacity: var(--lv-fx-in);
    }
    [data-lv-fx~="slide-cover-arrow"] > [data-lv-fx-layer="slide-cover-arrow"] > span {
      position: absolute; inset: 0; display: grid; place-items: center;
      background: var(--lv-fx-color); color: var(--lv-sca-ink);
      transform: translateX(calc(var(--lv-sca-dir) * 100%));
      transition: transform calc(.3s * var(--lv-fx-speed)) ease-in-out;
    }
    [data-lv-fx~="slide-cover-arrow"] > [data-lv-fx-layer="slide-cover-arrow"] svg {
      width: 1.4em; height: 1.4em; transform: scale(calc(.6 + .4 * var(--lv-fx-strength)));
    }
    [data-lv-fx~="slide-cover-arrow"] > [data-lv-sca-label] {
      transition: transform calc(.3s * var(--lv-fx-speed)) ease-in-out;
    }
    [data-lv-fx~="slide-cover-arrow"]:is(:hover, :focus-visible) > [data-lv-fx-layer] > span { transform: translateX(0); }
    [data-lv-fx~="slide-cover-arrow"]:is(:hover, :focus-visible) > [data-lv-sca-label] {
      transform: translateX(calc(var(--lv-sca-dir) * -100% * var(--lv-fx-in)));
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="slide-cover-arrow"] > [data-lv-fx-layer] > span { transform: none; opacity: 0; transition: opacity .2s ease; }
      [data-lv-fx~="slide-cover-arrow"]:is(:hover, :focus-visible) > [data-lv-fx-layer] > span { opacity: 1; }
      [data-lv-fx~="slide-cover-arrow"] > [data-lv-sca-label] { transition: opacity .2s ease; }
      [data-lv-fx~="slide-cover-arrow"]:is(:hover, :focus-visible) > [data-lv-sca-label] { transform: none; opacity: 0; }
    }
  `,
  setup(el, ctx) {
    const cs = getComputedStyle(el);
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (cs.position === 'static') { el.style.position = 'relative'; el.style.isolation = 'isolate'; }
    // The label slides, so its nodes move into one wrapper that keeps the original flow
    const nodes = [...el.childNodes];
    const label = document.createElement('span');
    label.setAttribute('data-lv-sca-label', '');
    const flex = /flex|grid/.test(cs.display);
    label.style.cssText = flex ? 'display:inline-flex;align-items:inherit;justify-content:inherit;gap:inherit;flex-direction:inherit' : 'display:inline-block';
    el.insertBefore(label, nodes[0] || null);
    label.append(...nodes);

    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'slide-cover-arrow');
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>';
    el.append(layer);
    return () => {
      layer.remove();
      while (label.firstChild) el.insertBefore(label.firstChild, label);
      label.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<button data-demo-target style="padding:12px 28px;border-radius:999px;border:2px solid #8b6cff;background:transparent;color:#c7b8ff;font:600 15px system-ui,sans-serif;cursor:pointer">Get started</button>`,
  source: 'library/scout/effects-scout-v2-2026-11-03.json (slide-cover-arrow)',
  credits: [{ name: 'Animata (arrow-button)', url: 'https://github.com/codse/animata', license: 'MIT', use: 'adapted technique (cover sweep + label slide)' }],
});
