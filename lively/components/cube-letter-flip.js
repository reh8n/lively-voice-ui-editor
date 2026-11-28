// Cube letter flip: on hover or focus each letter tumbles like a tiny cube, a coloured twin face rolling in from below.
// Technique: per-letter two-face cube (preserve-3d, translateZ(0.5lh)) rotated 90deg with a per-letter transition delay.
// Staggered cube idea follows Text3DFlip / ScrewText (Magic UI, Inspira UI, MIT); the code is original.
// Words sit in white-space:nowrap spans so lines still break only between words.
Lively.component({
  name: 'cube-letter-flip',
  label: 'Cube letter flip',
  category: 'text',
  vibe: ['playful', 'techy'],
  example: 'flip each letter like a 3d cube',
  match: /\b(letters? (?:flip|rotate|tumble|roll)\w* (?:like|as) (?:a |tiny )?(?:3[- ]?d )?cubes?|(?:3[- ]?d|cube) letter[- ]?flip\w*|flip (?:each |every |the )?letters? (?:in )?(?:3[- ]?d|one by one)|flip (?:each |every )?letter like a (?:3[- ]?d )?cube|rolling 3[- ]?d (?:text|letters)|letter by letter flip)\b/,
  target: 'self',
  vars: {
    '--lv-cube-stagger': ['<time>', '40ms'],
    '--lv-cube-dir': ['<number>', '1'],
  },
  css: `
    [data-lv-fx~="cube-letter-flip"] [data-lv-cf-word] { white-space: nowrap; }
    [data-lv-fx~="cube-letter-flip"] [data-lv-cf] { display: inline-block; white-space: pre; perspective: 700px; }
    [data-lv-fx~="cube-letter-flip"] [data-lv-cf-cube] {
      display: inline-block; position: relative; transform-style: preserve-3d;
      transform: translateZ(-0.5lh);
      transition: transform calc(0.55s * var(--lv-fx-speed)) cubic-bezier(.3, 1.4, .5, 1);
      transition-delay: calc(var(--i) * var(--lv-cube-stagger) * var(--lv-fx-speed));
    }
    [data-lv-fx~="cube-letter-flip"] [data-lv-cf-face] {
      display: inline-block; backface-visibility: hidden; -webkit-backface-visibility: hidden;
      transform: translateZ(0.5lh);
    }
    [data-lv-fx~="cube-letter-flip"] [data-lv-cf-face="b"] {
      position: absolute; left: 0; top: 0;
      transform: rotateX(calc(90deg * var(--lv-cube-dir))) translateZ(0.5lh);
      color: color-mix(in srgb, var(--lv-fx-color) calc(100% * var(--lv-fx-in)), currentColor);
    }
    [data-lv-fx~="cube-letter-flip"]:hover [data-lv-cf-cube],
    [data-lv-fx~="cube-letter-flip"]:focus-visible [data-lv-cf-cube],
    [data-lv-fx~="cube-letter-flip"]:focus-within [data-lv-cf-cube] {
      transform: translateZ(-0.5lh) rotateX(calc(-90deg * var(--lv-cube-dir)));
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="cube-letter-flip"] [data-lv-cf-cube] { transition: none; }
      [data-lv-fx~="cube-letter-flip"]:hover [data-lv-cf-cube],
      [data-lv-fx~="cube-letter-flip"]:focus-within [data-lv-cf-cube] { transform: translateZ(-0.5lh); }
    }
  `,
  setup(el, ctx) {
    const prevLabel = el.getAttribute('aria-label');
    const items = [];
    let idx = 0;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.data.trim()) texts.push(n);
    const full = el.textContent.replace(/\s+/g, ' ').trim();
    const mk = (tag, attr, text) => {
      const s = document.createElement(tag);
      s.setAttribute(attr[0], attr[1]);
      if (text != null) s.textContent = text;
      return s;
    };
    for (const t of texts) {
      const frag = document.createDocumentFragment();
      for (const part of t.data.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); continue; }
        const word = mk('span', ['data-lv-cf-word', '']);
        for (const ch of Array.from(part)) {
          const wrap = mk('span', ['data-lv-cf', '']);
          const cube = mk('span', ['data-lv-cf-cube', '']);
          wrap.setAttribute('aria-hidden', 'true');
          cube.style.setProperty('--i', idx++);
          cube.append(mk('span', ['data-lv-cf-face', 'a'], ch), mk('span', ['data-lv-cf-face', 'b'], ch));
          wrap.append(cube);
          word.append(wrap);
        }
        frag.append(word);
      }
      const nodes = [...frag.childNodes];
      t.replaceWith(frag);
      items.push({ orig: t, nodes });
    }
    el.setAttribute('aria-label', full);
    return () => {
      for (const it of items) { it.nodes[0].before(it.orig); for (const n of it.nodes) n.remove(); }
      if (prevLabel === null) el.removeAttribute('aria-label'); else el.setAttribute('aria-label', prevLabel);
    };
  },
  demo: `<a data-demo-target href="#" style="display:inline-block;font:700 38px/1.3 system-ui,sans-serif;color:#e8e8f0;text-decoration:none">Hover to tumble the letters</a>`,
  source: 'github.com/magicuidesign/magicui text-3d-flip; github.com/unovue/inspira-ui screw-text',
  credits: [
    { name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (text-3d-flip)' },
    { name: 'Inspira UI', url: 'https://github.com/unovue/inspira-ui', license: 'MIT', use: 'technique reference (screw-text)' },
  ],
});
