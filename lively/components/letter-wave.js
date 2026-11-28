// Letter wave: a soft crest travels through the letters, each one lifting, swelling and turning in turn, on a loop.
// Technique: letters split into inline-block spans sharing one @keyframes, offset by a per-letter negative delay.
// Wave shape (lift, scale, rotateY) follows the text-shimmer-wave idea (Motion-Primitives, MIT); the code is original.
// Words sit in white-space:nowrap spans so lines still break only between words.
Lively.component({
  name: 'letter-wave',
  label: 'Letter wave',
  category: 'text',
  vibe: ['playful', 'calm'],
  example: 'make each letter bob in a wave',
  match: /\b(wave (?:the |these |this )?(?:letters|text|word)s?|letters? (?:bob|wave|ripple)\w*|(?:make )?(?:the )?(?:text|word|letters) ripple letter by letter|ripple letter by letter|(?:each|every) letter (?:bobs?|waves?)|bobbing letters|wavy (?:letters|text))\b/,
  target: 'self',
  vars: {
    '--lv-wave-height': ['<length>', '0.18em'],
    '--lv-wave-scale': ['<number>', '1.12'],
    '--lv-wave-spread': ['<number>', '1'],
  },
  css: `
    [data-lv-fx~="letter-wave"] [data-lv-wv-word] { white-space: nowrap; }
    [data-lv-fx~="letter-wave"] [data-lv-wv] {
      display: inline-block; white-space: pre; transform-origin: 50% 70%;
      animation: lv-letter-wave calc(1.2s * var(--lv-fx-speed)) ease-in-out infinite;
      animation-delay: calc(var(--i) * -1.2s * var(--lv-fx-speed) / var(--lv-wave-spread) / var(--n));
    }
    @keyframes lv-letter-wave {
      0%, 55%, 100% { transform: none; color: inherit; }
      28% {
        transform: translateY(calc(var(--lv-wave-height) * -1 * var(--lv-fx-in) * var(--lv-fx-strength)))
          perspective(400px) rotateY(calc(12deg * var(--lv-fx-in) * var(--lv-fx-strength)))
          scale(calc(1 + (var(--lv-wave-scale) - 1) * var(--lv-fx-in) * var(--lv-fx-strength)));
        color: color-mix(in srgb, var(--lv-fx-color) calc(100% * var(--lv-fx-in)), currentColor);
      }
    }
    @media (prefers-reduced-motion: reduce) { [data-lv-fx~="letter-wave"] [data-lv-wv] { animation: none; } }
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
        const word = document.createElement('span');
        word.setAttribute('data-lv-wv-word', '');
        for (const ch of Array.from(part)) {
          const s = document.createElement('span');
          s.setAttribute('data-lv-wv', '');
          s.setAttribute('aria-hidden', 'true');
          s.textContent = ch;
          word.append(s);
          spans.push(s);
        }
        frag.append(word);
      }
      const nodes = [...frag.childNodes];
      t.replaceWith(frag);
      items.push({ orig: t, nodes });
    }
    spans.forEach((s, i) => { s.style.setProperty('--i', i); s.style.setProperty('--n', spans.length); });
    el.setAttribute('aria-label', full);
    return () => {
      for (const it of items) { it.nodes[0].before(it.orig); for (const n of it.nodes) n.remove(); }
      if (prevLabel === null) el.removeAttribute('aria-label'); else el.setAttribute('aria-label', prevLabel);
    };
  },
  demo: `<h2 data-demo-target style="margin:0;font:700 40px/1.2 system-ui,sans-serif;color:#e8e8f0">Ride the wave of letters</h2>`,
  source: 'github.com/ibelick/motion-primitives text-shimmer-wave; github.com/karthikmudunuri/eldoraui wavy-text',
  credits: [
    { name: 'Motion-Primitives', url: 'https://github.com/ibelick/motion-primitives', license: 'MIT', use: 'technique reference (text-shimmer-wave)' },
    { name: 'Eldora UI', url: 'https://github.com/karthikmudunuri/eldoraui', license: 'MIT', use: 'technique reference (wavy-text)' },
  ],
});
