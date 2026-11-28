// Power-on reveal: a left-to-right clip wipe plus a short stepped opacity flicker, once, when scrolled into view.
// Timings from library/specs/rive.md (flicker wipe-on reveal: 600ms wipe cubic-bezier(.7,0,.2,1), 300ms linear
// flicker 0 -> 1 -> .35 -> 1, 90ms stagger) and library/specs/resend.md (grid power-on: stepped stutter stops).
// Technique: JS only marks elements hidden (so nothing is hidden if JS fails); an IntersectionObserver flips them on.
Lively.component({
  name: 'power-on-reveal',
  label: 'Power-on reveal',
  category: 'load-in',
  vibe: ['techy', 'bold', 'retro'],
  example: 'power on when it scrolls in',
  match: /\b(power(?:s|ed)?[- ]on|flicker(?:s|ing)?[- ]in|boot(?:s|ing)?[- ]up|wipe[- ]in|glitch(?:es)?[- ]in(?!\s+text))\b/,
  target: 'self',
  vars: {
    '--lv-pwr-duration': ['<time>', '600ms'],
    '--lv-pwr-stagger': ['<time>', '90ms'],
    '--lv-pwr-index': ['<number>', '0', 'internal'],
  },
  css: `
    @keyframes lv-pwr-wipe {
      from { clip-path: inset(-40px calc(100% + 40px) -40px -40px); }
      to   { clip-path: inset(-40px); }
    }
    @keyframes lv-pwr-flicker {
      0%   { opacity: 0; }
      25%  { opacity: 1; }
      45%  { opacity: var(--lv-pwr-dip, .35); }
      70%  { opacity: 1; }
      100% { opacity: 1; }
    }
    @keyframes lv-pwr-fade { from { opacity: 0; } to { opacity: 1; } }
    [data-lv-fx~="power-on-reveal"][data-lv-pwr],
    [data-lv-fx~="power-on-reveal"] > [data-lv-pwr] {
      --lv-pwr-dip: calc(1 - .65 * min(1, var(--lv-fx-strength)));
    }
    [data-lv-fx~="power-on-reveal"][data-lv-pwr="wait"],
    [data-lv-fx~="power-on-reveal"] > [data-lv-pwr="wait"] {
      opacity: 0; /* no clip-path here: a clipped-away element never reports as intersecting */
    }
    [data-lv-fx~="power-on-reveal"][data-lv-pwr="on"],
    [data-lv-fx~="power-on-reveal"] > [data-lv-pwr="on"] {
      animation:
        lv-pwr-wipe calc(var(--lv-pwr-duration) * var(--lv-fx-speed)) cubic-bezier(.7, 0, .2, 1) calc(var(--lv-pwr-index) * var(--lv-pwr-stagger) * var(--lv-fx-speed)) both,
        lv-pwr-flicker calc(300ms * var(--lv-fx-speed)) linear calc(var(--lv-pwr-index) * var(--lv-pwr-stagger) * var(--lv-fx-speed)) both;
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="power-on-reveal"][data-lv-pwr="on"],
      [data-lv-fx~="power-on-reveal"] > [data-lv-pwr="on"] { animation: lv-pwr-fade .3s linear both; }
    }
  `,
  setup(el, ctx) {
    const kids = [...el.children];
    const targets = kids.length >= 2 ? kids : [el];
    const staggered = targets !== kids ? false : true;
    for (const t of targets) t.setAttribute('data-lv-pwr', 'wait');
    const io = new IntersectionObserver((entries) => {
      let i = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const t = e.target;
        if (staggered) t.style.setProperty('--lv-pwr-index', String(i++));
        t.setAttribute('data-lv-pwr', 'on');
        io.unobserve(t);
      }
    }, { threshold: 0.1 });
    for (const t of targets) io.observe(t);
    return () => {
      io.disconnect();
      for (const t of targets) {
        t.removeAttribute('data-lv-pwr');
        t.style.removeProperty('--lv-pwr-index');
        if (!t.getAttribute('style')) t.removeAttribute('style');
      }
    };
  },
  demo: `<div data-demo-target style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:420px;font:14px system-ui,sans-serif;color:#e8e8f0"><div style="padding:16px;border-radius:12px;background:#14141c;border:1px solid rgba(255,255,255,.1)"><b>CPU</b><div style="opacity:.6;margin-top:4px">Online</div></div><div style="padding:16px;border-radius:12px;background:#14141c;border:1px solid rgba(255,255,255,.1)"><b>GPU</b><div style="opacity:.6;margin-top:4px">Online</div></div><div style="padding:16px;border-radius:12px;background:#14141c;border:1px solid rgba(255,255,255,.1)"><b>NET</b><div style="opacity:.6;margin-top:4px">Online</div></div></div>`,
  source: 'rive.com — library/specs/rive.md#1, #2; resend.com — library/specs/resend.md#2',
  credits: [],
});
