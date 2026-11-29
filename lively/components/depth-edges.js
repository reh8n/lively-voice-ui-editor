// Depth edges: children blur and fade as they near the top and bottom edges of their scroll area, sharp in the middle.
// Spec: library/specs/supabase.md (component 1). Uses CSS scroll-driven animations (animation-timeline: view())
// with an entry and an exit animation per child; falls back to an IntersectionObserver that sets --lv-depth per child.
// Original code.
Lively.component({
  name: 'depth-edges',
  label: 'Depth edges',
  category: 'scroll',
  vibe: ['premium', 'calm', 'minimal'],
  example: 'blur the edges as I scroll',
  match: /\b(depth of field|depth[- ]blur|blur(?:s)? (?:out )?(?:the )?edges?|fade (?:out )?(?:at|on|towards?) the (?:top and bottom )?edges?|fade at (?:the )?edges)\b/,
  target: 'self',
  vars: {
    '--lv-depth-blur': ['<length>', '6px'],
    '--lv-depth-min': ['<number>', '0.3'],
    '--lv-depth': ['<number>', '0', 'internal'],
  },
  css: `
    [data-lv-fx~="depth-edges"] {
      --lv-de-blur: calc(var(--lv-depth-blur) * var(--lv-fx-strength) * var(--lv-fx-in));
      --lv-de-op: calc(1 - (1 - var(--lv-depth-min)) * min(1, var(--lv-fx-strength)) * var(--lv-fx-in));
    }
    @keyframes lv-depth-in  { from { opacity: var(--lv-de-op); filter: blur(var(--lv-de-blur)); } to { opacity: 1; filter: blur(0px); } }
    @keyframes lv-depth-out { from { opacity: 1; filter: blur(0px); } to { opacity: var(--lv-de-op); filter: blur(var(--lv-de-blur)); } }
    @supports (animation-timeline: view()) {
      [data-lv-fx~="depth-edges"] > * {
        animation: lv-depth-in linear backwards, lv-depth-out linear forwards;
        animation-timeline: view(), view();
        animation-range: entry 0% entry 100%, exit 0% exit 100%;
      }
    }
    @supports not (animation-timeline: view()) {
      [data-lv-fx~="depth-edges"] > * {
        opacity: calc(1 - (1 - var(--lv-de-op)) * var(--lv-depth));
        filter: blur(calc(var(--lv-de-blur) * var(--lv-depth)));
        transition: opacity .12s linear, filter .12s linear;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="depth-edges"] > * { animation: none; opacity: 1; filter: none; transition: none; }
    }
  `,
  setup(el, ctx) {
    if (ctx.reduced || CSS.supports('animation-timeline', 'view()')) return;
    const kids = [...el.children];
    const saved = new Map(kids.map((k) => [k, k.getAttribute('style')]));
    let root = null;
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) { root = p; break; }
    }
    const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const r = e.isIntersecting ? Math.min(1, e.intersectionRatio * 1.05) : 0;
        e.target.style.setProperty('--lv-depth', String(+(1 - r).toFixed(2)));
      }
    }, { root, threshold: thresholds });
    kids.forEach((k) => io.observe(k));
    return () => {
      io.disconnect();
      kids.forEach((k) => {
        const s = saved.get(k);
        if (s === null) k.removeAttribute('style'); else k.setAttribute('style', s);
      });
    };
  },
  demo: `<div data-demo-target style="height:340px;overflow-y:auto;display:flex;flex-direction:column;gap:14px;padding:90px 16px;border-radius:16px;background:#0e0e13;font:14px/1.5 system-ui,sans-serif;color:#e8e8ee">${['Ana', 'Ben', 'Chi', 'Dev', 'Eli', 'Fay', 'Gus', 'Hana'].map((n, i) => `<div style="flex:none;background:#17171c;border:1px solid #26262e;border-radius:12px;padding:16px 18px"><b style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><img src="/lively/components/media/${['puppy', 'fox', 'bear', 'lion', 'walrus', 'pug', 'jellyfish', 'strawberries'][i]}.jpg" alt="" style="width:32px;height:32px;border-radius:50%;object-fit:cover">${n}</b><div style="opacity:.65">Shipping on this stack cut our launch time from weeks to days. Review ${i + 1}.</div></div>`).join('')}</div>`,
  source: 'supabase.com — library/specs/supabase.md#1',
  credits: [],
});
