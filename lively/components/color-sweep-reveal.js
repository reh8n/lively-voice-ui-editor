// Colour sweep reveal: text is invisible ahead of a band of vivid colour that sweeps left to right,
// leaving the settled text colour behind it. Technique after Magic UI DiaTextReveal (MIT); written from scratch.
// background-clip:text gradient whose stops follow a registered custom property animated by CSS (easeInOutCubic).
// The hidden state is only applied by setup(), so without JS the text stays readable; on completion the
// element returns to plain text rendering.
Lively.component({
  name: 'color-sweep-reveal',
  label: 'Colour sweep reveal',
  category: 'load-in',
  vibe: ['premium', 'playful'],
  example: 'reveal the heading with a colour sweep',
  match: /\b((?:rainbow|colou?rful|gradient|colou?r) (?:sweep|wipe)\w*|sweeps? (?:in|across|over) (?:the |this |that )?(?:text|heading|title|headline)|dia (?:browser )?(?:style )?(?:text )?reveal)\b/,
  target: 'self',
  vars: {
    '--lv-sweep-a': ['<color>', '#4cc9f0'],
    '--lv-sweep-b': ['<color>', '#ff6ec7'],
    '--lv-sweep-delay': ['<time>', '0ms'],
    '--lv-sweep-p': ['<percentage>', '0%', 'internal'],
  },
  css: `
    [data-lv-fx~="color-sweep-reveal"][data-lv-sweep="idle"],
    [data-lv-fx~="color-sweep-reveal"][data-lv-sweep="go"] {
      --lv-sweep-w: calc(30% * var(--lv-fx-strength));
      --lv-sweep-head: calc(var(--lv-sweep-p) * 1.3);
      --lv-sweep-tail: calc(var(--lv-sweep-head) - var(--lv-sweep-w));
      background-image: linear-gradient(90deg,
        currentColor 0%, currentColor var(--lv-sweep-tail),
        var(--lv-sweep-a) var(--lv-sweep-tail), var(--lv-fx-color) calc(var(--lv-sweep-tail) + var(--lv-sweep-w) / 2), var(--lv-sweep-b) var(--lv-sweep-head),
        transparent var(--lv-sweep-head), transparent 100%);
      background-repeat: no-repeat;
      -webkit-background-clip: text; background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    [data-lv-fx~="color-sweep-reveal"][data-lv-sweep="go"] {
      animation: lv-sweep-run calc(1.5s * var(--lv-fx-speed)) cubic-bezier(.65,0,.35,1) var(--lv-sweep-delay) both;
    }
    @keyframes lv-sweep-run { from { --lv-sweep-p: 0%; } to { --lv-sweep-p: 100%; } }
  `,
  setup(el, ctx) {
    let io;
    const done = () => el.setAttribute('data-lv-sweep', 'done');
    const onEnd = (e) => { if (e.target === el && e.animationName === 'lv-sweep-run') done(); };
    if (ctx.reduced) done();
    else {
      el.setAttribute('data-lv-sweep', 'idle');
      el.addEventListener('animationend', onEnd);
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver((es) => {
          if (!es.some((e) => e.isIntersecting)) return;
          io.disconnect();
          el.setAttribute('data-lv-sweep', 'go');
        }, { threshold: 0.2 });
        io.observe(el);
      } else done();
    }
    return () => {
      io?.disconnect();
      el.removeEventListener('animationend', onEnd);
      el.removeAttribute('data-lv-sweep');
    };
  },
  demo: `<div style="padding:56px 32px;border-radius:16px;background:#0e0e16;font-family:system-ui,sans-serif;text-align:center">
    <h2 data-demo-target style="margin:0;font-size:52px;line-height:1.1;letter-spacing:-0.03em;font-weight:800;color:#f4f2ff">Say it, see it</h2>
  </div>`,
  source: 'github.com/magicuidesign/magicui dia-text-reveal (technique only)',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (dia-text-reveal)' }],
});
