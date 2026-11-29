// Blur rise: on scroll into view, rise + sharpen from blur + fade in (scale 0.98 -> 1), once per view.
// Technique reference: Magic UI blur-fade (MIT, https://github.com/magicuidesign/magicui). Code is original.
// The hidden state exists only while JS has marked the targets, so a JS failure never hides content.
Lively.component({
  name: 'blur-rise',
  label: 'Blur rise',
  category: 'scroll',
  vibe: ['premium', 'calm', 'minimal'],
  example: 'reveal these on scroll',
  match: /\b(scroll[- ]?(?:reveal\w*|rise\w*|in\b)|reveal\w*(?: \w+){0,3} (?:on|as \w+) scroll\w*|blur(?:s|red)? (?:it |them )?in (?:on|as \w+) scroll\w*|rise[- ]in|rises? in|animate\w* (?:it |them |these |this )?in (?:on|as \w+) scroll\w*)\b/,
  target: 'self',
  vars: {
    '--lv-blurrise-distance': ['<length>', '50px'],
    '--lv-blurrise-blur': ['<length>', '10px'],
    '--lv-blurrise-stagger': ['<time>', '80ms'],
  },
  css: `
    [data-lv-fx~="blur-rise"] [data-lv-br], [data-lv-fx~="blur-rise"][data-lv-br] { will-change: opacity, translate, scale, filter; }
    [data-lv-br~="wait"] {
      opacity: 0;
      translate: 0 calc(var(--lv-blurrise-distance) * var(--lv-fx-strength));
      scale: 0.98;
      filter: blur(calc(var(--lv-blurrise-blur) * var(--lv-fx-strength)));
    }
    [data-lv-br~="play"] {
      transition: opacity calc(700ms * var(--lv-fx-speed)) cubic-bezier(0.215, 0.61, 0.355, 1),
                  translate calc(700ms * var(--lv-fx-speed)) cubic-bezier(0.215, 0.61, 0.355, 1),
                  scale calc(700ms * var(--lv-fx-speed)) cubic-bezier(0.215, 0.61, 0.355, 1),
                  filter calc(700ms * var(--lv-fx-speed)) cubic-bezier(0.215, 0.61, 0.355, 1);
      transition-delay: calc(var(--lv-br-i, 0) * var(--lv-blurrise-stagger) * var(--lv-fx-speed));
    }
    [data-lv-br~="reduced"] { translate: none; scale: none; filter: none; }
    [data-lv-br~="reduced"][data-lv-br~="play"] { transition: opacity 200ms linear; transition-delay: 0s; }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-br~="wait"], [data-lv-br~="play"] { translate: none; scale: none; filter: none; }
      [data-lv-br~="play"] { transition: opacity 200ms linear; transition-delay: 0s; }
    }
  `,
  setup(el, ctx) {
    const kids = [...el.children].filter((c) => !/^(SCRIPT|STYLE)$/.test(c.tagName));
    const targets = kids.length > 1 ? kids : [el];
    const saved = targets.map((t) => t.getAttribute('style'));
    const mark = (t, state) => t.setAttribute('data-lv-br', ctx.reduced ? `${state} reduced` : state);
    const finish = (t) => {
      t.removeAttribute('data-lv-br');
      t.style.removeProperty('--lv-br-i');
      if (!t.getAttribute('style')) t.removeAttribute('style');
    };
    const ends = new Map();
    targets.forEach((t, i) => {
      t.style.setProperty('--lv-br-i', String(i));
      mark(t, 'wait');
      const onEnd = (e) => { if (e.target === t && e.propertyName === 'opacity') { t.removeEventListener('transitionend', onEnd); ends.delete(t); finish(t); } };
      ends.set(t, onEnd);
      t.addEventListener('transitionend', onEnd);
    });
    el.getBoundingClientRect(); // commit the hidden state so even elements already in view animate

    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      raf = requestAnimationFrame(() => targets.forEach((t) => mark(t, 'play')));
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      targets.forEach((t, i) => {
        if (ends.has(t)) t.removeEventListener('transitionend', ends.get(t));
        t.removeAttribute('data-lv-br');
        if (saved[i] === null) t.removeAttribute('style'); else t.setAttribute('style', saved[i]);
      });
    };
  },
  demo: `<div data-demo-target style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:8px">
    ${[['Fast', 'waterfall'], ['Private', 'snowcamp'], ['Synced', 'river'], ['Open', 'hills'], ['Themeable', 'alley'], ['Tiny', 'strawberries']].map(([t, img], i) => `<div style="background:linear-gradient(180deg,#17171c,#101014);border:1px solid #26262e;border-radius:14px;padding:12px 14px 18px;min-height:120px;color:#e8e8ee;font:14px/1.5 system-ui,sans-serif">
      <img src="/lively/components/media/${img}.jpg" alt="" style="display:block;width:100%;height:84px;object-fit:cover;border-radius:9px;margin-bottom:12px"><div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#8b6cff">0${i + 1}</div>
      <div style="font-size:18px;font-weight:600;margin:6px 0 4px">${t}</div>
      <div style="color:#8a8a96">A short line describing this feature of the product.</div></div>`).join('')}
  </div>`,
  source: 'linear.app — library/specs/linear.md#3; raycast.com — library/specs/raycast.md#3',
  credits: [{ name: 'Magic UI blur-fade', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference' }],
});
