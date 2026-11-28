/* Adapted from unovue/inspira-ui/app/components/inspira/ui/tracing-beam/TracingBeam.vue, MIT, (c) rahulv.dev.
   Technique only: a muted rail with a gradient beam whose tip follows scroll progress, lagging behind with a spring-like ease.
   Rewritten: progress comes from a CSS view() timeline (rAF scroll fallback) and the lag is a CSS transition. */
Lively.component({
  name: 'scroll-trace-line',
  label: 'Scroll trace line',
  category: 'scroll',
  vibe: ['techy', 'premium', 'calm'],
  example: 'add a tracing beam down the side',
  match: /\b(tracing beam|trace line|scroll[- ]trace|(?:glowing )?(?:line|beam)s? that (?:fills?|travels?|follows?|glows?)(?: [\w']+){0,4}|glowing beam down the side|progress line (?:next to|beside|down|along))\b/,
  target: 'self',
  vars: {
    '--lv-trace-offset': ['<length>', '24px'],
    '--lv-trace-width': ['<length>', '2px'],
    '--lv-trace-lag': ['<number>', '0.7'],
    '--lv-st-p': ['<number>', '0', 'internal'],
  },
  css: `
    @keyframes lv-st-run { from { --lv-st-p: 0; } to { --lv-st-p: 1; } }
    [data-lv-fx~="scroll-trace-line"] { view-timeline: --lv-st block; }
    [data-lv-fx~="scroll-trace-line"] > [data-lv-fx-layer="scroll-trace-line"] {
      position: absolute; top: 0; bottom: 0; left: calc(-1 * var(--lv-trace-offset)); width: 14px; margin-left: -7px;
      overflow: clip; pointer-events: none; z-index: 1;
      opacity: calc(var(--lv-fx-in) * min(1, var(--lv-fx-strength)));
    }
    [data-lv-fx~="scroll-trace-line"] > [data-lv-fx-layer="scroll-trace-line"][data-inside] { left: 8px; }
    [data-lv-fx~="scroll-trace-line"] > [data-lv-fx-layer="scroll-trace-line"][data-tl="css"] {
      animation: lv-st-run linear both; animation-timeline: --lv-st; animation-range: cover 50vh cover calc(100% - 50vh);
    }
    [data-lv-fx~="scroll-trace-line"] > [data-lv-fx-layer="scroll-trace-line"]::before,
    [data-lv-fx~="scroll-trace-line"] > [data-lv-fx-layer="scroll-trace-line"]::after { content: ""; position: absolute; top: 0; bottom: 0; }
    [data-lv-fx~="scroll-trace-line"] > [data-lv-fx-layer="scroll-trace-line"]::before {
      left: 50%; width: var(--lv-trace-width); transform: translateX(-50%); border-radius: 99px;
      background: color-mix(in srgb, var(--lv-fx-color) 22%, transparent);
    }
    [data-lv-fx~="scroll-trace-line"] > [data-lv-fx-layer="scroll-trace-line"]::after {
      left: 0; right: 0;
      background:
        radial-gradient(circle at 50% 100%, #fff 0 2px, var(--lv-fx-color) 3px, transparent 7px) bottom / 14px 14px no-repeat,
        linear-gradient(to bottom, transparent, var(--lv-fx-color)) center / var(--lv-trace-width) 100% no-repeat;
      filter: drop-shadow(0 0 calc(5px * var(--lv-fx-strength)) var(--lv-fx-color));
      transform: translateY(calc((var(--lv-st-p) - 1) * 100%));
      transition: transform calc(var(--lv-trace-lag) * var(--lv-fx-speed) * 1s) cubic-bezier(.2, .9, .25, 1.05);
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="scroll-trace-line"] > [data-lv-fx-layer="scroll-trace-line"]::after { transition: none; }
    }
  `,
  setup(el) {
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'scroll-trace-line');
    layer.setAttribute('aria-hidden', 'true');
    const cs = getComputedStyle(el);
    const addedPos = cs.position === 'static';
    if (addedPos) { el.style.position = 'relative'; el.style.isolation = 'isolate'; }
    if (cs.overflowX !== 'visible') layer.setAttribute('data-inside', '');
    el.append(layer);
    let off = () => {};
    if (CSS.supports('animation-timeline', 'view()') && CSS.supports('view-timeline', '--x block')) {
      layer.setAttribute('data-tl', 'css');
    } else {
      let raf = 0;
      const update = () => {
        raf = 0;
        const r = el.getBoundingClientRect();
        const p = r.height > 0 ? (innerHeight / 2 - r.top) / r.height : 0;
        layer.style.setProperty('--lv-st-p', Math.min(1, Math.max(0, p)).toFixed(4));
      };
      const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
      addEventListener('scroll', queue, { passive: true });
      addEventListener('resize', queue, { passive: true });
      update();
      off = () => { removeEventListener('scroll', queue); removeEventListener('resize', queue); cancelAnimationFrame(raf); };
    }
    return () => {
      off(); layer.remove();
      if (addedPos) { el.style.removeProperty('position'); el.style.removeProperty('isolation'); }
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<article data-demo-target style="width:min(420px,100%);padding:6px 4px;margin-left:28px;color:#d9d9ea;font:14px/1.7 system-ui,sans-serif"><h3 style="margin:0 0 8px;color:#fff">Reading along</h3><p>A thin rail runs beside this article. As you scroll through it, a glowing beam fills the rail and its bright tip trails a little behind you.</p><p style="opacity:.75">The beam sits outside the text, so nothing in the article moves.</p><p style="opacity:.75">Keep going to watch it reach the end.</p></article>`,
  source: 'github.com/unovue/inspira-ui — TracingBeam',
  credits: [{ name: 'Inspira UI', url: 'https://github.com/unovue/inspira-ui', license: 'MIT', use: 'tracing beam technique (rail, gradient tip following scroll with a spring lag)' }],
});
