// Sparkle text: four-point stars pop up at random spots over the text, twinkle (grow, spin, shrink) and vanish, on a loop.
// Technique: a decorative layer span holds short-lived absolutely placed SVG stars; a timer spawns one at a time up to a cap,
// each removed when its CSS twinkle animation ends. Pauses when off screen or the tab is hidden.
// Star twinkle idea follows SparklesText (Magic UI, MIT) and Josh Comeau's sparkle write-up; the code is original.
Lively.component({
  name: 'sparkle-text',
  label: 'Sparkle text',
  category: 'text',
  vibe: ['playful', 'premium'],
  example: 'add twinkling stars to this word',
  match: /\b(sparkl(?:e|es|ing|y)\b(?: (?:stars?|effect|text|on|to|around|over))?|twinkl(?:e|es|ing)(?: stars?)?|twinkling stars?|(?:little |tiny )?stars? (?:around|over|on) (?:the |this |that )?(?:text|word|badge|title))\b/,
  target: 'self',
  vars: {
    '--lv-sparkle-size': ['<length>', '20px'],
    '--lv-sparkle-density': ['<number>', '1'],
  },
  css: `
    [data-lv-fx-layer="sparkle-text"] { position: absolute; inset: 0; pointer-events: none; overflow: visible; z-index: 2; }
    [data-lv-fx-layer="sparkle-text"] i {
      position: absolute; left: var(--x); top: var(--y); width: var(--s); height: var(--s); margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2);
      color: var(--c); opacity: 0; pointer-events: none;
      animation: lv-sparkle-twinkle calc(0.9s * var(--lv-fx-speed)) ease-in-out both;
    }
    [data-lv-fx-layer="sparkle-text"] i svg { display: block; width: 100%; height: 100%; fill: currentColor; filter: drop-shadow(0 0 3px currentColor); }
    @keyframes lv-sparkle-twinkle {
      0% { opacity: 0; transform: scale(0) rotate(75deg); }
      50% { opacity: var(--lv-fx-in); transform: scale(var(--k)) rotate(120deg); }
      100% { opacity: 0; transform: scale(0) rotate(150deg); }
    }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx-layer="sparkle-text"] i { animation: none; opacity: var(--lv-fx-in); transform: scale(var(--k)); }
    }
  `,
  setup(el, ctx) {
    const cs = getComputedStyle(el);
    const prevPos = el.style.position, prevIso = el.style.isolation, hadStyle = el.hasAttribute('style');
    const wasStatic = cs.position === 'static';
    if (wasStatic) { el.style.position = 'relative'; el.style.isolation = 'isolate'; }
    const layer = document.createElement('span');
    layer.setAttribute('data-lv-fx-layer', 'sparkle-text');
    layer.setAttribute('aria-hidden', 'true');
    el.append(layer);
    const STAR = '<svg viewBox="0 0 160 160" aria-hidden="true"><path d="M80 0C80 0 84.3 53.4 100.4 69.6C116.6 85.7 160 80 160 80C160 80 116.6 76.3 100.4 92.4C84.3 108.6 80 160 80 160C80 160 75.7 108.6 59.6 92.4C43.4 76.3 0 80 0 80C0 80 43.4 85.7 59.6 69.6C75.7 53.4 80 0 80 0Z"/></svg>';
    const num = (p, d) => parseFloat(getComputedStyle(el).getPropertyValue(p)) || d;
    const spawn = (still) => {
      const base = getComputedStyle(el).getPropertyValue('--lv-sparkle-size').trim() || '20px';
      const k = 0.6 + Math.random() * 0.8;
      const s = document.createElement('i');
      s.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--y:${(Math.random() * 100).toFixed(1)}%;--s:${base};--k:${k.toFixed(2)};` +
        `--c:${Math.random() < 0.5 ? 'var(--lv-fx-color)' : 'color-mix(in srgb, var(--lv-fx-color) 45%, #fff)'};`;
      s.innerHTML = STAR;
      if (!still) s.addEventListener('animationend', () => s.remove(), { once: true });
      layer.append(s);
    };
    const max = () => Math.max(1, Math.round(5 * num('--lv-sparkle-density', 1) * Math.min(2, num('--lv-fx-strength', 1))));
    let timer = 0, visible = true;
    const tick = () => {
      if (!visible || document.hidden) return;
      if (layer.childElementCount < max() && Math.random() < 0.85) spawn(false);
    };
    const start = () => { if (!timer && !ctx.reduced) timer = setInterval(tick, 160); };
    const stop = () => { clearInterval(timer); timer = 0; };
    let io;
    if (ctx.reduced) for (let i = 0; i < 3; i++) spawn(true);
    else {
      io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
      io.observe(el);
      start();
    }
    return () => {
      stop();
      if (io) io.disconnect();
      layer.remove();
      if (wasStatic) {
        el.style.position = prevPos; el.style.isolation = prevIso;
        if (!hadStyle && !el.getAttribute('style')) el.removeAttribute('style');
      }
    };
  },
  demo: `<span data-demo-target style="display:inline-block;padding:6px 10px;font:800 44px/1.2 system-ui,sans-serif;color:#e8e8f0">Magic moments</span>`,
  source: 'github.com/magicuidesign/magicui sparkles-text; joshwcomeau.com/react/animated-sparkles-in-react',
  credits: [
    { name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference (sparkles-text)' },
  ],
});
