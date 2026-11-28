// Pixel tile reveal: a 6x4 grid of tiles fades in at random, greyscale first, then the picture washes into colour.
// Technique after Magic UI PixelImage (MIT); written from scratch, nothing copied.
// No overlay is needed: every tile is one cell of a CSS mask on the element itself, driven by 24 registered
// alpha variables that each fade in with their own random delay. That works on an <img> (which cannot hold
// children) and on any block alike, adds no nodes and cannot shift layout. When the reveal ends the mask and
// filter are dropped, so the element is back to exactly its own rendering; under reduced motion nothing is hidden.
const COLS = 6, ROWS = 4, N = COLS * ROWS;
const cells = Array.from({ length: N }, (_, i) => i);
const rnd = cells.map(() => (Math.random() * 0.95).toFixed(2)); // delay as a share of the max delay (1.2s)
const vars = { '--lv-pixel-gray': ['<number>', '1', 'internal'] };
for (const i of cells) vars[`--lv-pixel-c${i}`] = ['<number>', '0', 'internal'];

Lively.component({
  name: 'pixel-tile-reveal',
  label: 'Pixel tile reveal',
  category: 'load-in',
  vibe: ['techy', 'premium'],
  example: 'reveal the image with pixel tiles',
  match: /\b(pixel(?:ated|ate|ize[sd]?)? (?:reveal|tiles?|in|image|build\w*)|(?:tile|tiles|mosaic|pixels?) (?:reveal|fade|in\b)|(?:builds?|assembles?) (?:itself |up )?(?:from|out of|of) (?:pixels|tiles)|tiles? fade in|mosaic reveal|tile reveal)\b/,
  target: 'self',
  vars,
  css: `
    [data-lv-fx~="pixel-tile-reveal"][data-lv-pixel="idle"],
    [data-lv-fx~="pixel-tile-reveal"][data-lv-pixel="go"] {
      -webkit-mask-image: ${cells.map((i) => `linear-gradient(rgba(0,0,0,var(--lv-pixel-c${i})),rgba(0,0,0,var(--lv-pixel-c${i})))`).join(',')};
      mask-image: ${cells.map((i) => `linear-gradient(rgba(0,0,0,var(--lv-pixel-c${i})),rgba(0,0,0,var(--lv-pixel-c${i})))`).join(',')};
      -webkit-mask-size: ${(100 / COLS + 0.4).toFixed(2)}% ${(100 / ROWS + 0.6).toFixed(2)}%;
      mask-size: ${(100 / COLS + 0.4).toFixed(2)}% ${(100 / ROWS + 0.6).toFixed(2)}%;
      -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
      -webkit-mask-position: ${cells.map((i) => `${((i % COLS) / (COLS - 1) * 100).toFixed(1)}% ${(Math.floor(i / COLS) / (ROWS - 1) * 100).toFixed(1)}%`).join(',')};
      mask-position: ${cells.map((i) => `${((i % COLS) / (COLS - 1) * 100).toFixed(1)}% ${(Math.floor(i / COLS) / (ROWS - 1) * 100).toFixed(1)}%`).join(',')};
      filter: grayscale(calc(var(--lv-pixel-gray) * min(1, var(--lv-fx-strength))));
    }
    [data-lv-fx~="pixel-tile-reveal"][data-lv-pixel="go"] {
      animation: ${cells.map((i) => `lv-pixel-c${i} calc(1s * var(--lv-fx-speed)) ease-out calc(${rnd[i]} * 1.2s * var(--lv-fx-speed)) both`).join(',')},
        lv-pixel-gray calc(1s * var(--lv-fx-speed)) ease-out calc(1.3s * var(--lv-fx-speed)) both;
    }
    @keyframes lv-pixel-gray { from { --lv-pixel-gray: 1; } to { --lv-pixel-gray: 0; } }
    ${cells.map((i) => `@keyframes lv-pixel-c${i} { from { --lv-pixel-c${i}: 0; } to { --lv-pixel-c${i}: 1; } }`).join('\n    ')}
  `,
  setup(el, ctx) {
    let io;
    const done = () => el.setAttribute('data-lv-pixel', 'done');
    const onEnd = (e) => { if (e.target === el && e.animationName === 'lv-pixel-gray') done(); };
    if (ctx.reduced) done();
    else {
      el.setAttribute('data-lv-pixel', 'idle');
      el.addEventListener('animationend', onEnd);
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver((es) => {
          if (!es.some((e) => e.isIntersecting)) return;
          io.disconnect();
          el.setAttribute('data-lv-pixel', 'go');
        }, { threshold: 0.2 });
        io.observe(el);
      } else done();
    }
    return () => {
      io?.disconnect();
      el.removeEventListener('animationend', onEnd);
      el.removeAttribute('data-lv-pixel');
    };
  },
  demo: `<div style="padding:32px;border-radius:16px;background:#0e0e16;display:flex;justify-content:center">
    <img data-demo-target alt="Gradient placeholder" style="display:block;width:360px;height:240px;border-radius:12px;object-fit:cover" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='240'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23ff6ec7'/%3E%3Cstop offset='.5' stop-color='%238b6cff'/%3E%3Cstop offset='1' stop-color='%234cc9f0'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='360' height='240' fill='url(%23g)'/%3E%3Ccircle cx='250' cy='80' r='46' fill='%23ffd166'/%3E%3Cpath d='M0 240 L120 120 L200 190 L270 140 L360 240Z' fill='%23140f2a' opacity='.7'/%3E%3C/svg%3E">
  </div>`,
  source: 'github.com/magicuidesign/magicui pixel-image (technique only)',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (pixel-image)' }],
});
