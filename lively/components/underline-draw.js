// Underline draw: an underline grows left to right under a link on hover/focus and exits to the right on leave.
// Technique: a background-image gradient whose background-size animates 0% -> 100% on an inner wrapper span
// (box-decoration-break: clone, so it works across wrapped lines). The link's own background is untouched.
// Timing is estimated from library/scout/effects-scout-2026-11-03.json (link-underline-draw); original code.
Lively.component({
  name: 'underline-draw',
  label: 'Underline draw',
  category: 'hover',
  vibe: ['minimal', 'premium'],
  example: 'add an animated underline',
  match: /\b(animated underlines?|underlines? on hover|underlines? that draws? in|fancy (?:link|nav|menu) hover|fancy link)\b/,
  target: 'self',
  vars: {
    '--lv-underline-thickness': ['<length>', '2px'],
    '--lv-underline-offset': ['<length>', '1px'],
  },
  css: `
    [data-lv-fx~="underline-draw"] [data-lv-fx-wrap="underline-draw"],
    [data-lv-fx-wrap="underline-draw"][data-lv-own] {
      background-image: linear-gradient(currentColor, currentColor);
      background-repeat: no-repeat;
      background-position: 100% calc(100% - var(--lv-underline-offset));
      background-size: 0% var(--lv-underline-thickness);
      -webkit-box-decoration-break: clone; box-decoration-break: clone;
      transition: background-size calc(0.3s * var(--lv-fx-speed)) cubic-bezier(.65, 0, .35, 1);
    }
    [data-lv-fx-wrap="underline-draw"][data-lv-colored] { background-image: linear-gradient(var(--lv-fx-color), var(--lv-fx-color)); }
    a:hover > [data-lv-fx-wrap="underline-draw"], a:focus-visible > [data-lv-fx-wrap="underline-draw"] {
      background-position: 0% calc(100% - var(--lv-underline-offset));
      background-size: calc(100% * var(--lv-fx-in)) var(--lv-underline-thickness);
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx-wrap="underline-draw"] { transition: none !important; }
    }
  `,
  setup(el, ctx) {
    const links = el.matches('a') ? [el] : [...el.querySelectorAll('a')];
    const wraps = [];
    for (const a of links) {
      if (!a.firstChild) continue;
      const w = document.createElement('span');
      w.setAttribute('data-lv-fx-wrap', 'underline-draw');
      if (a === el) w.setAttribute('data-lv-own', '');
      w.append(...a.childNodes);
      a.append(w);
      wraps.push(w);
    }
    // --lv-fx-color is always registered, so detect whether the user set one: if not, use currentColor
    const sync = () => {
      const set = el.style.getPropertyValue('--lv-fx-color') !== '';
      for (const w of wraps) w.toggleAttribute('data-lv-colored', set);
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(el, { attributes: true, attributeFilter: ['style'] });
    return () => {
      mo.disconnect();
      for (const w of wraps) {
        w.replaceWith(...w.childNodes);
      }
    };
  },
  demo: `<nav data-demo-target style="display:flex;gap:28px;padding:20px 24px;font:500 15px/1.5 system-ui,sans-serif;color:#e8e8f0"><a href="#" style="color:inherit;text-decoration:none">Product</a><a href="#" style="color:inherit;text-decoration:none">Pricing</a><a href="#" style="color:inherit;text-decoration:none;max-width:90px">Customer stories and docs</a><a href="#" style="color:inherit;text-decoration:none">Changelog</a></nav>`,
  source: 'web research — library/scout/effects-scout-2026-11-03.json',
  credits: [],
});
