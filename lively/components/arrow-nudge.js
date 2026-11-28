// Arrow nudge: the trailing arrow icon of a link/button hops along its direction on hover/focus.
// Adapted from codse/animata/animata/button/external-link-button.tsx, MIT, (c) Animata
// (icon translate + scale on parent hover, 150ms). Icon detection and the arrow-character / last-word fallbacks are original.
Lively.component({
  name: 'arrow-nudge',
  label: 'Arrow nudge',
  category: 'hover',
  vibe: ['minimal', 'premium'],
  example: 'nudge the arrow on hover',
  match: /\b(nudge (?:the |its |their )?(?:arrow|icon|link)s?|arrows? (?:nudges?|hops?|jumps?|moves?|slides?) (?:forward |right |over )?(?:when|on)\b|(?:make )?the (?:external[- ]link |link )?(?:arrow|icon) (?:jump|hop|nudge)s?|arrow nudge)\b/,
  target: 'self',
  vars: {
    '--lv-nudge-distance': ['<length>', '4px'],
    '--lv-nudge-scale': ['<number>', '1.1'],
  },
  css: `
    [data-lv-fx~="arrow-nudge"] [data-lv-nudge] {
      --lv-nudge-dx: 1; --lv-nudge-dy: 0; --lv-nudge-k: 1;
      transition: transform calc(.15s * var(--lv-fx-speed)) cubic-bezier(.4, 0, .2, 1);
    }
    [data-lv-fx~="arrow-nudge"] span[data-lv-nudge] { display: inline-block; }
    [data-lv-fx~="arrow-nudge"] [data-lv-nudge="ne"] { --lv-nudge-dx: 1; --lv-nudge-dy: -1; }
    [data-lv-fx~="arrow-nudge"] [data-lv-nudge="se"] { --lv-nudge-dx: 1; --lv-nudge-dy: 1; }
    [data-lv-fx~="arrow-nudge"] [data-lv-nudge="nw"] { --lv-nudge-dx: -1; --lv-nudge-dy: -1; }
    [data-lv-fx~="arrow-nudge"] [data-lv-nudge="sw"] { --lv-nudge-dx: -1; --lv-nudge-dy: 1; }
    [data-lv-fx~="arrow-nudge"] [data-lv-nudge="w"] { --lv-nudge-dx: -1; }
    [data-lv-fx~="arrow-nudge"] [data-lv-nudge="n"] { --lv-nudge-dx: 0; --lv-nudge-dy: -1; }
    [data-lv-fx~="arrow-nudge"] [data-lv-nudge="s"] { --lv-nudge-dx: 0; --lv-nudge-dy: 1; }
    [data-lv-fx~="arrow-nudge"] [data-lv-nudge="last"] { --lv-nudge-k: .6; }
    [data-lv-fx~="arrow-nudge"]:is(:hover, :focus-visible) [data-lv-nudge] {
      transform:
        translate(calc(var(--lv-nudge-dx) * var(--lv-nudge-k) * var(--lv-nudge-distance) * var(--lv-fx-in) * var(--lv-fx-strength)),
                  calc(var(--lv-nudge-dy) * var(--lv-nudge-k) * var(--lv-nudge-distance) * var(--lv-fx-in) * var(--lv-fx-strength)))
        scale(calc(1 + (var(--lv-nudge-scale) - 1) * var(--lv-fx-in) * var(--lv-nudge-k)));
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="arrow-nudge"] [data-lv-nudge] { transition: filter .15s ease; }
      [data-lv-fx~="arrow-nudge"]:is(:hover, :focus-visible) [data-lv-nudge] { transform: none; filter: brightness(1.35); }
    }
    [data-lv-fx~="arrow-nudge"] [data-lv-nudge][data-reduced] { transition: filter .15s ease; }
    [data-lv-fx~="arrow-nudge"]:is(:hover, :focus-visible) [data-lv-nudge][data-reduced] { transform: none; filter: brightness(1.35); }
  `,
  setup(el, ctx) {
    const ARROWS = { '→': 'e', '›': 'e', '»': 'e', '➜': 'e', '➔': 'e', '⟶': 'e', '↗': 'ne', '↘': 'se', '↖': 'nw', '↙': 'sw', '←': 'w', '‹': 'w', '↑': 'n', '↓': 's' };
    const undo = [];
    const mark = (node, dir) => {
      node.setAttribute('data-lv-nudge', dir);
      if (ctx.reduced) node.setAttribute('data-reduced', '');
      undo.push(() => { node.removeAttribute('data-lv-nudge'); node.removeAttribute('data-reduced'); });
    };
    // Deepest last piece of visible content: an svg/img icon, or a text node
    const lastLeaf = (node) => {
      for (let n = node.lastChild; n; n = n.previousSibling) {
        if (n.nodeType === 3) { if (n.data.trim()) return n; continue; }
        if (n.nodeType !== 1 || n.hasAttribute('data-lively-ui')) continue;
        if (n.matches('svg, img, i, [data-icon]') || !n.childNodes.length) return n;
        const deeper = lastLeaf(n);
        if (deeper) return deeper;
      }
      return null;
    };
    const wrap = (text, from, to, dir) => {
      const orig = text.data, tail = text.splitText(from);
      const rest = tail.splitText(to - from);
      const span = document.createElement('span');
      tail.replaceWith(span);
      span.append(tail);
      mark(span, dir);
      undo.push(() => { span.remove(); rest.remove(); text.data = orig; });
    };
    const leaf = lastLeaf(el);
    if (leaf && leaf.nodeType === 1) {
      const hint = `${leaf.getAttribute('class') || ''} ${leaf.getAttribute('data-icon') || ''} ${leaf.querySelector?.('title')?.textContent || ''}`.toLowerCase();
      mark(leaf, /up[-_ ]?right|external|arrow[-_ ]?out|north[-_ ]?east/.test(hint) ? 'ne' : /down[-_ ]?right/.test(hint) ? 'se' : 'e');
    } else if (leaf) {
      const t = leaf.data, end = t.replace(/\s+$/, '').length, ch = t[end - 1];
      if (ARROWS[ch]) wrap(leaf, end - 1, end, ARROWS[ch]);
      else {
        const m = /(\S+)\s*$/.exec(t); // no icon: nudge the last word slightly
        if (m) wrap(leaf, m.index, m.index + m[1].length, 'last');
      }
    }
    return () => { for (const u of undo.reverse()) u(); };
  },
  demo: `<a data-demo-target href="#" style="display:inline-flex;align-items:center;gap:6px;padding:10px 18px;border-radius:10px;background:#8b6cff;color:#fff;font:600 15px system-ui,sans-serif;text-decoration:none">Open dashboard<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="arrow-up-right"><path d="M7 17 17 7M8 7h9v9"/></svg></a>`,
  source: 'library/scout/effects-scout-v2-2026-11-03.json (arrow-nudge)',
  credits: [{ name: 'Animata (external-link-button)', url: 'https://github.com/codse/animata', license: 'MIT', use: 'adapted technique (icon translate+scale on parent hover)' }],
});
