// Velocity skew: content leans in the direction of travel when you scroll fast, then eases upright when you stop.
// Technique: one shared passive scroll listener wakes a single rAF loop that measures scroll speed, eases each element's
// skew toward clamp(speed/300) and writes it as a CSS variable. The loop sleeps once everything is upright. Original code.
(() => {
  const els = new Set(), cur = new WeakMap();
  let raf = 0, lastY = 0, lastT = 0, fresh = false, on = false;
  const num = (cs, p, d) => { const v = parseFloat(cs.getPropertyValue(p)); return Number.isNaN(v) ? d : v; };
  const frame = (now) => {
    raf = 0;
    if (fresh) { fresh = false; lastY = scrollY; lastT = now; raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.1, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    const v = (scrollY - lastY) / dt;
    lastY = scrollY;
    let live = Math.abs(v) > 1;
    for (const el of els) {
      const cs = getComputedStyle(el);
      const max = num(cs, '--lv-vskew-max', 10) * Math.min(2, num(cs, '--lv-fx-strength', 1)) * num(cs, '--lv-fx-in', 1);
      const sens = num(cs, '--lv-vskew-sens', 1), spd = Math.max(0.1, num(cs, '--lv-fx-speed', 1));
      const target = Math.max(-max, Math.min(max, (v / 300) * sens));
      let k = cur.get(el) || 0;
      k += (target - k) * (1 - Math.exp((-dt * (target ? 12 : 6)) / spd)); // quick to lean, slower to settle (about 0.8s)
      if (Math.abs(k) > 0.02) { el.style.setProperty('--lv-vs-t', `skewY(${k.toFixed(2)}deg)`); live = true; }
      else { k = 0; el.style.removeProperty('--lv-vs-t'); }
      cur.set(el, k);
    }
    if (live) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf) { fresh = true; raf = requestAnimationFrame(frame); } };
  Lively.component({
    name: 'velocity-skew',
    label: 'Velocity skew',
    category: 'scroll',
    vibe: ['bold', 'playful'],
    example: 'skew the images when I scroll fast',
    match: /\b(velocity[- ]skew|skew\w*(?: \w+){0,3} (?:when|as|while|with)(?: \w+){0,2} scroll\w*|(?:content |it |they |things )?lean\w* (?:when|while|as) (?:i |you )?scroll\w*|elastic skew|scroll[- ]speed (?:distortion|skew))\b/,
    target: 'children',
    vars: {
      '--lv-vskew-max': ['<number>', '10'],
      '--lv-vskew-sens': ['<number>', '1'],
    },
    css: `[data-lv-fx~="velocity-skew"] { transform: var(--lv-vs-t, none); }
      @media (prefers-reduced-motion: reduce) { [data-lv-fx~="velocity-skew"] { transform: none; } }`,
    setup(el, ctx) {
      if (ctx.reduced) return () => {};
      els.add(el);
      if (!on) { addEventListener('scroll', wake, { passive: true }); on = true; }
      return () => {
        els.delete(el);
        el.style.removeProperty('--lv-vs-t');
        if (!el.getAttribute('style')) el.removeAttribute('style');
        if (!els.size) { removeEventListener('scroll', wake); on = false; cancelAnimationFrame(raf); raf = 0; }
      };
    },
    demo: `<div data-demo-target style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;width:100%">${['fjord', 'aurora', 'canyon'].map((n) => `<div style="height:130px;border-radius:12px;background:linear-gradient(180deg,transparent 45%,#000b),url(/lively/components/media/${n}.jpg) center/cover;color:#fff;font:700 15px system-ui,sans-serif;padding:14px;display:flex;align-items:flex-end;text-transform:capitalize">${n}</div>`).join('')}</div>`,
    source: 'web research — library/scout/effects-scout-v2-2026-11-03.json',
    credits: [],
  });
})();
