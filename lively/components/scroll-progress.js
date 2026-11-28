// Scroll progress: a thin bar fixed to the top of the viewport fills left to right with scroll progress.
// On body/html it tracks the whole page; on any other element, scroll progress through that element.
// Technique: scroll-driven animation (scroll(root) or the element's named view timeline) behind CSS.supports;
// fallback is a passive scroll listener throttled with rAF that sets --lv-sp-p. Original code.
Lively.component({
  name: 'scroll-progress',
  label: 'Scroll progress',
  category: 'scroll',
  vibe: ['minimal', 'calm'],
  example: 'add a reading progress bar',
  match: /\b(progress bars?(?: at the top)?|reading progress|scroll progress|scroll indicator|show (?:me )?how far (?:down|along) (?:i am|i'm|the page)(?: i am)?)\b/,
  target: 'self',
  vars: {
    '--lv-progress-height': ['<length>', '3px'],
    '--lv-sp-p': ['<number>', '0', 'internal'],
  },
  css: `
    @keyframes lv-sp-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    [data-lv-fx~="scroll-progress"]:not(body):not(html) { view-timeline: --lv-sp block; }
    [data-lv-fx~="scroll-progress"] > [data-lv-fx-layer="scroll-progress"] {
      position: fixed; top: 0; left: 0; width: 100%; height: var(--lv-progress-height);
      transform-origin: left; transform: scaleX(var(--lv-sp-p)); z-index: 2147483000; pointer-events: none;
      background: var(--lv-fx-color); opacity: calc(var(--lv-fx-in) * min(1, var(--lv-fx-strength)));
    }
    [data-lv-fx~="scroll-progress"] > [data-lv-fx-layer="scroll-progress"][data-tl="root"] {
      animation: lv-sp-fill linear both; animation-timeline: scroll(root block);
    }
    [data-lv-fx~="scroll-progress"] > [data-lv-fx-layer="scroll-progress"][data-tl="view"] {
      animation: lv-sp-fill linear both; animation-timeline: --lv-sp; animation-range: cover 0% cover 100%;
    }
  `,
  setup(el, ctx) {
    const page = el === document.body || el === document.documentElement;
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'scroll-progress');
    layer.setAttribute('aria-hidden', 'true');
    el.append(layer);
    let off = () => {};
    if (CSS.supports('animation-timeline', page ? 'scroll(root)' : 'view()') && CSS.supports('view-timeline', '--x block')) {
      layer.setAttribute('data-tl', page ? 'root' : 'view');
    } else {
      let raf = 0;
      const update = () => {
        raf = 0;
        const vh = innerHeight;
        let p;
        if (page) {
          const max = document.documentElement.scrollHeight - vh;
          p = max > 0 ? scrollY / max : 0;
        } else {
          const r = el.getBoundingClientRect();
          p = (vh - r.top) / (vh + r.height);
        }
        layer.style.setProperty('--lv-sp-p', Math.min(1, Math.max(0, p)).toFixed(4));
      };
      const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
      addEventListener('scroll', queue, { passive: true });
      addEventListener('resize', queue, { passive: true });
      update();
      off = () => { removeEventListener('scroll', queue); removeEventListener('resize', queue); cancelAnimationFrame(raf); };
    }
    return () => { off(); layer.remove(); };
  },
  demo: `<article data-demo-target style="width:340px;height:220px;overflow:auto;padding:16px 20px;border-radius:14px;background:#14141c;color:#e8e8f0;font:14px/1.6 system-ui,sans-serif"><h3 style="margin:0 0 8px">Reading list</h3><p>Scroll the page to watch a thin bar fill across the top of the viewport as you move through this article.</p><p style="opacity:.7">Quiet motion, no layout shift, and it never gets in the way of the content below it.</p><p style="opacity:.7">Keep going, the bar follows you down the page.</p></article>`,
  source: 'web research — library/scout/effects-scout-2026-11-03.json',
  credits: [],
});
