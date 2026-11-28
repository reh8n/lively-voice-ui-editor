// Rolling number: every digit in the element becomes a clipped vertical 0-9 strip that rolls
// to its real value when the element enters the view. Technique informed by Motion-Primitives
// sliding-number and Magic UI number-ticker (MIT); the code here is original.
Lively.component({
  name: 'rolling-number',
  label: 'Rolling number',
  category: 'text',
  vibe: ['premium', 'techy', 'bold'],
  example: 'roll the numbers up',
  match: /\b(?:roll(?:ing)? (?:the |these |those )?numbers?|count(?:ing)? up|counter animation|animate the numbers?|odometer)\b/,
  target: 'self',
  vars: {
    '--lv-rollnum-stagger': ['<time>', '70ms'],
  },
  css: `
    [data-lv-fx~="rolling-number"] .lv-rn {
      position: relative; display: inline-block; overflow: clip;
      font-variant-numeric: tabular-nums; text-indent: 0; letter-spacing: inherit;
      /* soften digits entering and leaving the slot; the fade sits in the empty space above and below the glyph */
      -webkit-mask-image: linear-gradient(transparent, #000 .18em, #000 calc(100% - .18em), transparent);
      mask-image: linear-gradient(transparent, #000 .18em, #000 calc(100% - .18em), transparent);
    }
    [data-lv-fx~="rolling-number"] .lv-rn > i { font-style: normal; visibility: hidden; }
    [data-lv-fx~="rolling-number"] .lv-rn > b {
      position: absolute; left: 0; top: 0; width: 100%; display: block; font-weight: inherit;
      text-align: center; will-change: transform; transform: translateY(0);
    }
    [data-lv-fx~="rolling-number"] .lv-rn > b > s { display: block; text-decoration: none; }
    [data-lv-fx~="rolling-number"] .lv-rn[data-on] > b {
      transform: translateY(calc(-100% * var(--rn-to) / 30));
      transition: transform calc(1.6s * var(--lv-fx-speed)) cubic-bezier(.16, 1, .3, 1)
        calc(var(--rn-i) * var(--lv-rollnum-stagger) * var(--lv-fx-speed));
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="rolling-number"] .lv-rn[data-on] > b { transition: none; }
    }
  `,
  setup(el, ctx) {
    const swaps = [];   // [original text node, inserted nodes]
    const cells = [];
    const prevLabel = el.getAttribute('aria-label');
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if (/\d/.test(n.data)) texts.push(n);
    if (!texts.length) return null;
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const strip = Array.from({ length: 30 }, (_, i) => `<s>${i % 10}</s>`).join('');
    let idx = 0;
    for (const node of texts) {
      const frag = document.createDocumentFragment();
      for (const part of node.data.split(/(\d)/)) {
        if (!part) continue;
        if (!/^\d$/.test(part)) { frag.append(part); continue; }
        const cell = document.createElement('span');
        cell.className = 'lv-rn';
        cell.setAttribute('aria-hidden', 'true');
        cell.dataset.d = part;
        cell.style.setProperty('--rn-i', idx++);
        cell.innerHTML = `<i>${part}</i><b>${strip}</b>`;
        cells.push(cell);
        frag.append(cell);
      }
      const inserted = [...frag.childNodes];
      node.replaceWith(frag);
      swaps.push([node, inserted]);
    }
    el.setAttribute('aria-label', label);

    const play = () => {
      const spins = ctx.reduced ? 0 : Math.max(0, Math.min(2, Math.round(parseFloat(getComputedStyle(el).getPropertyValue('--lv-fx-strength')) || 1)));
      for (const c of cells) {
        c.removeAttribute('data-on');
        c.style.setProperty('--rn-to', +c.dataset.d + 10 * spins);
      }
      void el.offsetWidth;  // restart the transition
      for (const c of cells) c.setAttribute('data-on', '');
    };
    const reset = () => { for (const c of cells) c.removeAttribute('data-on'); };

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? play() : reset();
    }, { threshold: 0.3 });
    io.observe(el);

    return () => {
      io.disconnect();
      for (const [orig, inserted] of swaps) {
        inserted[0].before(orig);
        for (const n of inserted) n.remove();
      }
      if (prevLabel === null) el.removeAttribute('aria-label'); else el.setAttribute('aria-label', prevLabel);
    };
  },
  demo: `<div data-demo-target style="display:flex;gap:48px;flex-wrap:wrap;padding:32px;background:#0b0b10;border-radius:16px;color:#eee;font-family:system-ui,sans-serif">
    <div><div style="font-size:44px;font-weight:700;line-height:1.2">$1,284,903</div><div style="opacity:.6;font-size:14px">processed</div></div>
    <div><div style="font-size:44px;font-weight:700;line-height:1.2">99.98%</div><div style="opacity:.6;font-size:14px">uptime</div></div>
    <div><div style="font-size:44px;font-weight:700;line-height:1.2">12,480</div><div style="opacity:.6;font-size:14px">teams</div></div>
  </div>`,
  source: 'stripe.com — library/specs/stripe.md#2',
  credits: [
    { name: 'Motion-Primitives', url: 'https://github.com/ibelick/motion-primitives', license: 'MIT', use: 'technique reference (sliding-number)' },
    { name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (number-ticker)' },
  ],
});
