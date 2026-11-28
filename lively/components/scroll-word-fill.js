// Scroll word fill: a paragraph starts faint and each word reaches full strength in reading order as you scroll through it.
// Technique: word spans (white-space:nowrap) fade from a dim opacity to 1 over their own slice of the element's view()
// timeline (animation-range). Without scroll-driven animations, an IntersectionObserver gates one rAF-throttled scroll
// handler that writes a single --lv-swf-p progress value; CSS clamp() maps it to each word. Idea follows TextReveal (Magic UI, MIT); original code.
Lively.component({
  name: 'scroll-word-fill',
  label: 'Scroll word fill',
  category: 'scroll',
  vibe: ['premium', 'calm', 'minimal'],
  example: 'make the words light up as I scroll',
  match: /\b(words? (?:light|lights|lit|fill|fills)(?: up)? (?:one by one |in order )?(?:as|while|when) (?:i|you|we) scroll\w*|(?:fill|light up) (?:the |this |that )?(?:paragraph|text|words)\b[^.]*\bscroll\w*|scroll[- ]?(?:highlighted|filled|lit) text|text reveals? word by word (?:on|as|while) \w*\s?scroll\w*|reveal(?:s)? (?:the )?(?:text|words|paragraph) word by word)\b/,
  target: 'self',
  vars: {
    '--lv-swf-dim': ['<number>', '0.28'],
    '--lv-swf-p': ['<number>', '0', 'internal'],
  },
  css: `
    [data-lv-fx~="scroll-word-fill"] { view-timeline: --lv-swf block; }
    [data-lv-fx~="scroll-word-fill"] [data-lv-swf] { white-space: nowrap; }
    @supports (animation-timeline: view()) {
      [data-lv-fx~="scroll-word-fill"]:not([data-lv-swf-js]) [data-lv-swf] {
        animation: lv-swf-fill linear both;
        animation-timeline: --lv-swf;
        animation-range-start: cover calc((8 + 52 * var(--i) / var(--n)) * 1%);
        animation-range-end: cover calc((8 + 52 * (var(--i) + 1) / var(--n)) * 1%);
      }
    }
    @keyframes lv-swf-fill {
      from { opacity: clamp(0, calc(1 - (1 - var(--lv-swf-dim)) * var(--lv-fx-in) * var(--lv-fx-strength)), 1); }
      to { opacity: 1; }
    }
    [data-lv-fx~="scroll-word-fill"][data-lv-swf-js] [data-lv-swf] {
      opacity: clamp(0, calc(1 - (1 - var(--lv-swf-dim)) * var(--lv-fx-in) * var(--lv-fx-strength)
        * (1 - clamp(0, (var(--lv-swf-p) - var(--i) / var(--n)) * var(--n), 1))), 1);
    }
    @media (prefers-reduced-motion: reduce) { [data-lv-fx~="scroll-word-fill"] [data-lv-swf] { animation: none; opacity: 1; } }
  `,
  setup(el, ctx) {
    const prevLabel = el.getAttribute('aria-label');
    const items = [], spans = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.data.trim()) texts.push(n);
    const full = el.textContent.replace(/\s+/g, ' ').trim();
    for (const t of texts) {
      const frag = document.createDocumentFragment();
      for (const part of t.data.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); continue; }
        const w = document.createElement('span');
        w.setAttribute('data-lv-swf', '');
        w.setAttribute('aria-hidden', 'true');
        w.textContent = part;
        spans.push(w);
        frag.append(w);
      }
      const nodes = [...frag.childNodes];
      t.replaceWith(frag);
      items.push({ orig: t, nodes });
    }
    spans.forEach((s, i) => { s.style.setProperty('--i', i); s.style.setProperty('--n', spans.length); });
    el.setAttribute('aria-label', full);

    let io, raf = 0, onScroll;
    if (!ctx.reduced && !CSS.supports('animation-timeline', 'view()')) {
      el.setAttribute('data-lv-swf-js', '');
      const update = () => {
        raf = 0;
        const r = el.getBoundingClientRect(), vh = innerHeight;
        const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.4)));
        el.style.setProperty('--lv-swf-p', p.toFixed(4));
      };
      onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
      io = new IntersectionObserver(([e]) => {
        removeEventListener('scroll', onScroll);
        if (e.isIntersecting) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
      }, { rootMargin: '10% 0px' });
      io.observe(el);
    }
    return () => {
      if (io) io.disconnect();
      if (onScroll) removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      el.removeAttribute('data-lv-swf-js');
      el.style.removeProperty('--lv-swf-p');
      if (!el.getAttribute('style')) el.removeAttribute('style');
      for (const it of items) { it.nodes[0].before(it.orig); for (const n of it.nodes) n.remove(); }
      if (prevLabel === null) el.removeAttribute('aria-label'); else el.setAttribute('aria-label', prevLabel);
    };
  },
  demo: `<p data-demo-target style="margin:0;max-width:520px;font:600 26px/1.4 system-ui,sans-serif;color:#e8e8f0">Scroll slowly and every word of this paragraph wakes up in turn, as if a reader's finger were moving along the line, until the whole thought stands in full light.</p>`,
  source: 'github.com/magicuidesign/magicui text-reveal; github.com/unovue/inspira-ui text-scroll-reveal',
  credits: [
    { name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (text-reveal)' },
    { name: 'Inspira UI', url: 'https://github.com/unovue/inspira-ui', license: 'MIT', use: 'technique reference (text-scroll-reveal)' },
  ],
});
