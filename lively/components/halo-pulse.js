// Halo pulse: a soft ring repeatedly expands from the element's edge and fades, matching its border-radius.
// Technique: an aria-hidden layer with inset 0 and border-radius inherit; its box-shadow spread animates 0 -> distance
// while the colour fades out (the element's own box-shadow is untouched). A second ring on ::after runs half a period later.
// Pulsating-button idea (box-shadow spread loop) from Magic UI (MIT); code is original.
Lively.component({
  name: 'halo-pulse',
  label: 'Halo pulse',
  category: 'background',
  vibe: ['bold', 'playful'],
  example: 'make the button pulse with a halo ring',
  match: /\b(halo(?: pulse| ring)?|pulsing (?:ring|halo)|(?:glowing |attention )?ring (?:that )?(?:pulses|expands|radiates)|(?:glowing )?ring that expands|pulse with a (?:halo|ring)|attention (?:halo|ring)|sonar pulse|pulse ring)\b/,
  target: 'self',
  vars: {
    '--lv-halo-distance': ['<length>', '14px'],
  },
  css: `
    @keyframes lv-halo-out {
      from { box-shadow: 0 0 0 0 var(--lv-halo-from); }
      to   { box-shadow: 0 0 0 calc(var(--lv-halo-distance) * var(--lv-fx-in)) var(--lv-halo-to); }
    }
    [data-lv-fx~="halo-pulse"] > [data-lv-fx-layer="halo-pulse"] {
      --lv-halo-a: calc(55% * var(--lv-fx-in) * min(1, var(--lv-fx-strength)));
      --lv-halo-from: color-mix(in srgb, var(--lv-fx-color) var(--lv-halo-a), transparent);
      --lv-halo-to: color-mix(in srgb, var(--lv-fx-color) 0%, transparent);
      position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 1;
      animation: lv-halo-out calc(1.5s * var(--lv-fx-speed)) cubic-bezier(.16, 1, .3, 1) infinite;
    }
    [data-lv-fx~="halo-pulse"] > [data-lv-fx-layer="halo-pulse"]::after {
      content: ""; position: absolute; inset: 0; border-radius: inherit;
      animation: lv-halo-out calc(1.5s * var(--lv-fx-speed)) cubic-bezier(.16, 1, .3, 1) calc(-.75s * var(--lv-fx-speed)) infinite;
    }
    [data-lv-fx~="halo-pulse"] > [data-lv-fx-layer="halo-pulse"][data-reduced],
    [data-lv-fx~="halo-pulse"] > [data-lv-fx-layer="halo-pulse"][data-reduced]::after { animation: none; }
    [data-lv-fx~="halo-pulse"] > [data-lv-fx-layer="halo-pulse"][data-reduced] {
      box-shadow: 0 0 0 calc(var(--lv-halo-distance) * .4 * var(--lv-fx-in)) color-mix(in srgb, var(--lv-fx-color) calc(28% * var(--lv-fx-in)), transparent);
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="halo-pulse"] > [data-lv-fx-layer="halo-pulse"], [data-lv-fx~="halo-pulse"] > [data-lv-fx-layer="halo-pulse"]::after { animation: none; }
      [data-lv-fx~="halo-pulse"] > [data-lv-fx-layer="halo-pulse"] {
        box-shadow: 0 0 0 calc(var(--lv-halo-distance) * .4 * var(--lv-fx-in)) color-mix(in srgb, var(--lv-fx-color) calc(28% * var(--lv-fx-in)), transparent);
      }
    }
  `,
  setup(el, ctx) {
    // void elements (img, input) cannot hold a child layer
    if (/^(IMG|INPUT|VIDEO|CANVAS|SVG|HR|BR|TEXTAREA|SELECT)$/i.test(el.tagName)) return () => {};
    const prev = { position: el.style.position };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'halo-pulse');
    layer.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) layer.setAttribute('data-reduced', '');
    el.append(layer);
    return () => {
      layer.remove();
      el.style.position = prev.position;
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="display:flex;justify-content:center;padding:40px 0"><button data-demo-target style="padding:14px 28px;border:0;border-radius:14px;background:#8b6cff;color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer">Start free trial</button></div>`,
  source: 'github.com/magicuidesign/magicui — pulsating-button',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (PulsatingButton); original code' }],
});
