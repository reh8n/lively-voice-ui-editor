// Typewriter: characters appear one by one with a blinking caret that stays after typing ends.
// Technique: every character is wrapped in an inline span (visibility hidden until typed, so layout never jumps);
// a zero-width caret layer is moved after the last typed character. Original text nodes are kept for cleanup.
// Spec: library/specs/framer.md#1 (typing + caret). Pattern also seen in Motion-Primitives (MIT); code is original.
Lively.component({
  name: 'typewriter-text',
  label: 'Typewriter',
  category: 'text',
  vibe: ['techy', 'retro', 'playful'],
  example: 'type it out',
  match: /\b(typewriter|type (?:it|this|that|them) out|typing effect|type (?:the )?text in)\b/,
  target: 'self',
  vars: {
    '--lv-typewriter-cps': ['<number>', '18'],
  },
  css: `
    [data-lv-fx~="typewriter-text"] [data-lv-tw][data-hide] { visibility: hidden; }
    [data-lv-fx~="typewriter-text"] [data-lv-fx-layer="typewriter-text"] {
      display: inline-block; position: relative; width: 0; height: 1em; vertical-align: text-bottom; pointer-events: none;
      opacity: var(--lv-fx-in);
    }
    [data-lv-fx~="typewriter-text"] [data-lv-fx-layer="typewriter-text"]::before {
      content: ""; position: absolute; left: 0.04em; top: 0.05em; bottom: 0.05em; width: 0.09em; border-radius: 1px;
      background: var(--lv-fx-color);
      animation: lv-tw-blink calc(1.05s * var(--lv-fx-speed)) steps(1, end) infinite;
    }
    @keyframes lv-tw-blink { 0%, 55% { opacity: 1; } 55.1%, 100% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="typewriter-text"] [data-lv-fx-layer="typewriter-text"]::before { animation: none; }
    }
    [data-lv-fx~="typewriter-text"] [data-lv-fx-layer="typewriter-text"][data-reduced]::before { animation: none; }
  `,
  setup(el, ctx) {
    const items = [];
    const chars = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.data.length) texts.push(n);
    for (const t of texts) {
      const frag = document.createDocumentFragment();
      for (const ch of Array.from(t.data)) {
        const s = document.createElement('span');
        s.setAttribute('data-lv-tw', '');
        s.textContent = ch;
        if (!ctx.reduced) s.setAttribute('data-hide', '');
        frag.append(s);
        chars.push(s);
      }
      const nodes = [...frag.childNodes];
      t.replaceWith(frag);
      items.push({ orig: t, nodes });
    }
    const caret = document.createElement('span');
    caret.setAttribute('data-lv-fx-layer', 'typewriter-text');
    caret.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) caret.setAttribute('data-reduced', '');
    const place = (n) => {
      const next = chars[n];
      if (next) next.before(caret);
      else if (chars.length) chars[chars.length - 1].after(caret);
      else el.append(caret);
    };
    place(0);

    let raf = 0, typed = 0, t0 = 0, seen = false;
    const frame = (now) => {
      const cs = getComputedStyle(el);
      const cps = (parseFloat(cs.getPropertyValue('--lv-typewriter-cps')) || 18) / (parseFloat(cs.getPropertyValue('--lv-fx-speed')) || 1);
      const want = Math.max(0, Math.min(chars.length, Math.floor(((now - t0) / 1000) * cps)));
      if (want !== typed) {
        for (let i = typed; i < want; i++) chars[i].removeAttribute('data-hide');
        typed = want;
        place(typed);
      }
      raf = typed < chars.length ? requestAnimationFrame(frame) : 0;
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting && !seen) {
        seen = true;
        if (ctx.reduced) { place(chars.length); return; }
        t0 = performance.now() + 250;
        raf = requestAnimationFrame(frame);
      }
    }, { threshold: 0.3 });
    io.observe(el);
    if (ctx.reduced) place(chars.length);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      caret.remove();
      for (const it of items) { it.nodes[0].before(it.orig); for (const n of it.nodes) n.remove(); }
    };
  },
  demo: `<p data-demo-target style="margin:0;max-width:460px;font:500 26px/1.35 ui-monospace,Menlo,monospace;color:#e8e8f0">Create a landing page for a <strong style="color:#8b6cff">voice-driven</strong> editor.</p>`,
  source: 'framer.com — library/specs/framer.md#1',
  credits: [
    { name: 'Motion-Primitives', url: 'https://github.com/ibelick/motion-primitives', license: 'MIT', use: 'technique reference (text-effect / typing)' },
  ],
});
