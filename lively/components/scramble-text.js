// Glyph-scramble decode: every character cycles through random glyphs, then locks in left to right.
// Technique follows the text-scramble / hyper-text pattern (Motion-Primitives, Magic UI, MIT); the code is original.
// Each character becomes a fixed-width inline-block (measured from the real glyph) so the line never reflows.
Lively.component({
  name: 'scramble-text',
  label: 'Scramble text',
  category: 'text',
  vibe: ['techy', 'retro', 'bold'],
  example: 'scramble the text',
  match: /\b(scramble\w*|decode (?:the |this |that )?text|hacker text|glitch text in|matrix text)\b/,
  target: 'self',
  vars: {
    '--lv-scramble-stagger': ['<number>', '55'],
  },
  css: `
    [data-lv-fx~="scramble-text"] [data-lv-scr-word] { white-space: nowrap; }
    [data-lv-fx~="scramble-text"] [data-lv-scr] {
      display: inline-block; text-align: center; white-space: pre; vertical-align: baseline;
    }
    [data-lv-fx~="scramble-text"] [data-lv-scr][data-live] {
      color: color-mix(in srgb, var(--lv-fx-color) calc(100% * var(--lv-fx-in)), currentColor);
    }
  `,
  setup(el, ctx) {
    const cs = () => getComputedStyle(el);
    const GLYPHS = '!<>-_\\/[]{}=+*^?#%&$@01';
    const prevLabel = el.getAttribute('aria-label');
    const items = []; // { orig, nodes }
    const chars = []; // { span, real }
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.data.trim()) texts.push(n);
    const full = el.textContent.replace(/\s+/g, ' ').trim();
    for (const t of texts) {
      const frag = document.createDocumentFragment();
      // Characters sit inside a no-wrap span per word, so lines still break only between words
      for (const part of t.data.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); continue; }
        const word = document.createElement('span');
        word.setAttribute('data-lv-scr-word', '');
        for (const ch of Array.from(part)) {
          const s = document.createElement('span');
          s.setAttribute('data-lv-scr', '');
          s.setAttribute('aria-hidden', 'true');
          s.textContent = ch;
          word.append(s);
          chars.push({ span: s, real: ch });
        }
        frag.append(word);
      }
      const nodes = [...frag.childNodes];
      t.replaceWith(frag);
      items.push({ orig: t, nodes });
    }
    el.setAttribute('aria-label', full);
    for (const c of chars) c.w = c.span.getBoundingClientRect().width; // measure real glyphs before scrambling
    for (const c of chars) c.span.style.width = c.w + 'px';

    let raf = 0, last = 0, started = 0, seen = false;
    const show = (c, g) => { c.span.textContent = g; };
    const rand = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
    const settle = () => { for (const c of chars) { show(c, c.real); c.span.removeAttribute('data-live'); } };
    const frame = (now) => {
      const speed = parseFloat(cs().getPropertyValue('--lv-fx-speed')) || 1;
      const stagger = (parseFloat(cs().getPropertyValue('--lv-scramble-stagger')) || 55) * speed;
      const t = now - started, hold = 250 * speed;
      let pending = 0;
      const tick = now - last > 45 * speed;
      chars.forEach((c, i) => {
        if (t >= hold + i * stagger) { if (c.span.hasAttribute('data-live')) { show(c, c.real); c.span.removeAttribute('data-live'); } return; }
        pending++;
        if (tick) show(c, rand());
      });
      if (tick) last = now;
      raf = pending ? requestAnimationFrame(frame) : 0;
    };
    const run = () => {
      if (ctx.reduced || !chars.length) return;
      cancelAnimationFrame(raf);
      chars.forEach((c) => c.span.setAttribute('data-live', ''));
      started = performance.now();
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting && !seen) { seen = true; run(); }
    }, { threshold: 0.3 });
    io.observe(el);
    el.addEventListener('mouseenter', run);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('mouseenter', run);
      for (const it of items) { it.nodes[0].before(it.orig); for (const n of it.nodes) n.remove(); }
      if (prevLabel === null) el.removeAttribute('aria-label'); else el.setAttribute('aria-label', prevLabel);
    };
  },
  demo: `<h2 data-demo-target style="margin:0;font:700 34px/1.2 ui-monospace,Menlo,monospace;color:#e8e8f0;letter-spacing:.02em">Decode the <em style="color:#8b6cff">future</em> of the web</h2>`,
  source: 'locomotive.ca — library/specs/locomotive.md#component-1-glyph-scramble-text-decode',
  credits: [
    { name: 'Motion-Primitives', url: 'https://github.com/ibelick/motion-primitives', license: 'MIT', use: 'technique reference (text-scramble)' },
    { name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (hyper-text)' },
  ],
});
