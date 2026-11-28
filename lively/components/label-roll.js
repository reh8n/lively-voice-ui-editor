// Label roll: on hover the label rolls up out of a clipped line box while an identical copy rolls in from below.
// Timing/easing from library/specs/lusion.md (Effect 1): 0.3s cubic-bezier(0.4, 0, 0.1, 1), distance one line height.
// Original code: two stacked copies in a clip-path'd wrapper, both translated by -100% of the line box on hover.
Lively.component({
  name: 'label-roll',
  label: 'Label roll',
  category: 'hover',
  vibe: ['premium', 'minimal', 'bold'],
  example: 'roll the label',
  match: /\b(roll(?:ing)? (?:the |its |their )?(?:label|button text)s?|text roll(?:s|ing)? on hover|rolling (?:button )?text|label flip|flip(?:ping)? (?:the )?label)\b/,
  target: 'self',
  vars: {
    '--lv-roll-duration': ['<time>', '0.3s'],
    '--lv-roll-arrow': ['<number>', '0'],
  },
  css: `
    [data-lv-fx~="label-roll"] > [data-lv-fx-layer="label-roll"] {
      position: relative; display: inline-block; vertical-align: baseline;
      clip-path: inset(0); pointer-events: none;
    }
    [data-lv-fx~="label-roll"] [data-lv-roll="a"], [data-lv-fx~="label-roll"] [data-lv-roll="b"] {
      display: inline-block; white-space: inherit;
      transition: transform calc(var(--lv-roll-duration) * var(--lv-fx-speed)) cubic-bezier(0.4, 0, 0.1, 1);
    }
    [data-lv-fx~="label-roll"] [data-lv-roll="b"] {
      position: absolute; left: 0; top: 0; width: 100%;
      transform: translateY(calc(100% * var(--lv-fx-in)));
    }
    [data-lv-fx~="label-roll"]:hover [data-lv-roll="a"],
    [data-lv-fx~="label-roll"]:focus-visible [data-lv-roll="a"] { transform: translateY(calc(-100% * var(--lv-fx-in))); }
    [data-lv-fx~="label-roll"]:hover [data-lv-roll="b"],
    [data-lv-fx~="label-roll"]:focus-visible [data-lv-roll="b"] { transform: translateY(0); }
    [data-lv-fx~="label-roll"] > [data-lv-fx-layer="label-roll-arrow"] {
      position: absolute; right: .9em; top: 50%; width: .5em; height: .5em; margin-top: -.25em;
      border-top: 2px solid currentColor; border-right: 2px solid currentColor;
      pointer-events: none; opacity: 0;
      transform: translateX(-.6em) rotate(45deg);
      transition: transform calc(var(--lv-roll-duration) * var(--lv-fx-speed)) cubic-bezier(0.4, 0, 0.1, 1),
                  opacity calc(var(--lv-roll-duration) * var(--lv-fx-speed)) ease;
    }
    [data-lv-fx~="label-roll"]:hover > [data-lv-fx-layer="label-roll-arrow"],
    [data-lv-fx~="label-roll"]:focus-visible > [data-lv-fx-layer="label-roll-arrow"] {
      opacity: calc(var(--lv-roll-arrow) * var(--lv-fx-in));
      transform: translateX(0) rotate(45deg);
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="label-roll"] [data-lv-roll="b"] { display: none; }
      [data-lv-fx~="label-roll"]:hover [data-lv-roll="a"] { transform: none; }
      [data-lv-fx~="label-roll"] > [data-lv-fx-layer="label-roll-arrow"] { transition: none; transform: rotate(45deg); }
    }
    [data-lv-fx~="label-roll"] [data-reduced] [data-lv-roll="b"], [data-lv-fx~="label-roll"] [data-reduced][data-lv-roll="b"] { display: none; }
    [data-lv-fx~="label-roll"]:hover > [data-lv-fx-layer="label-roll"][data-reduced] [data-lv-roll="a"] { transform: none; }
  `,
  setup(el, ctx) {
    const prev = { position: el.style.position, isolation: el.style.isolation };
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.style.isolation = 'isolate';
    }
    const nodes = [...el.childNodes];
    const clip = document.createElement('span');
    clip.setAttribute('data-lv-fx-layer', 'label-roll');
    const a = document.createElement('span');
    a.setAttribute('data-lv-roll', 'a');
    const b = document.createElement('span');
    b.setAttribute('data-lv-roll', 'b');
    b.setAttribute('aria-hidden', 'true');
    if (ctx.reduced) clip.setAttribute('data-reduced', '');
    for (const n of nodes) { a.append(n.cloneNode(true)); }
    b.append(...a.childNodes);
    for (const n of nodes) a.append(n);
    for (const n of b.querySelectorAll('[id]')) n.removeAttribute('id');
    clip.append(a, b);
    el.append(clip);
    const arrow = document.createElement('span');
    arrow.setAttribute('data-lv-fx-layer', 'label-roll-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    el.append(arrow);
    return () => {
      for (const n of nodes) el.insertBefore(n, clip);
      clip.remove();
      arrow.remove();
      for (const k of Object.keys(prev)) el.style[k] = prev[k];
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="display:flex;gap:16px;align-items:center;padding:24px"><a href="#" data-demo-target style="display:inline-block;padding:14px 28px;border-radius:999px;background:#f2f2f5;color:#0b0b10;font:600 15px/1.2 system-ui,sans-serif;text-decoration:none;letter-spacing:.02em">Let's talk</a></div>`,
  source: 'lusion.co — library/specs/lusion.md#effect-1',
  credits: [],
});
