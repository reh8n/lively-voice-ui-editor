// Adapted from ibelick/motion-primitives, components/core/magnetic.tsx, MIT, (c) ibelick (technique only,
// rewritten without React/motion). Pull toward the pointer inside a radius, spring back on leave.
// Uses the `translate` property so other effects' transforms are untouched.
Lively.component({
  name: 'magnetic',
  label: 'Magnetic',
  category: 'hover',
  vibe: ['playful', 'premium', 'bold'],
  example: 'make it magnetic',
  match: /\b(magnetic|magnet(?:ic)? (?:button|effect|pull)|pull(?:s|ed)? (?:it |them |this )?(?:toward|towards|to) (?:the |my )?(?:cursor|mouse|pointer)|(?:follow|chase)s? the (?:mouse|cursor|pointer))\b/,
  target: 'self',
  vars: {
    '--lv-magnetic-radius': ['<length>', '80px'],   // reach beyond the element's edges
    '--lv-magnetic-pull': ['<number>', '0.35'],     // fraction of the pointer offset the element follows
    '--lv-magnetic-x': ['<number>', '0', 'internal'],
    '--lv-magnetic-y': ['<number>', '0', 'internal'],
    '--lv-magnetic-dur': ['<time>', '0.6s', 'internal'],
  },
  css: `
    @media (prefers-reduced-motion: no-preference) {
      [data-lv-fx~="magnetic"] {
        --lv-magnetic-k: calc(var(--lv-magnetic-pull) * var(--lv-fx-strength) * var(--lv-fx-in));
        translate: calc(var(--lv-magnetic-x) * var(--lv-magnetic-k) * 1px) calc(var(--lv-magnetic-y) * var(--lv-magnetic-k) * 1px);
        transition: translate var(--lv-magnetic-dur) cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      [data-lv-fx~="magnetic"] > * {
        translate: calc(var(--lv-magnetic-x) * var(--lv-magnetic-k) * 0.5px) calc(var(--lv-magnetic-y) * var(--lv-magnetic-k) * 0.5px);
        transition: translate var(--lv-magnetic-dur) cubic-bezier(0.34, 1.56, 0.64, 1);
      }
    }
  `,
  setup(el, ctx) {
    if (ctx.reduced) return;
    let raf = 0, px = 0, py = 0, near = false, last = null;
    const set = (x, y, dur) => {
      el.style.setProperty('--lv-magnetic-x', String(x));
      el.style.setProperty('--lv-magnetic-y', String(y));
      el.style.setProperty('--lv-magnetic-dur', dur);
    };
    const rest = () => { if (near) { near = false; set(0, 0, '0.6s'); } };
    const frame = () => {
      raf = 0;
      if (!el.isConnected) return;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      // Remove the current translate so the pull is measured from the resting position.
      const t = cs.translate === 'none' ? [0, 0] : cs.translate.split(' ').map(parseFloat);
      const cx = r.left + r.width / 2 - (t[0] || 0), cy = r.top + r.height / 2 - (t[1] || 0);
      const rad = parseFloat(cs.getPropertyValue('--lv-magnetic-radius')) || 80;
      const hw = r.width / 2, hh = r.height / 2;
      const dx = px - cx, dy = py - cy;
      // distance from the element's rest box edge
      const ex = Math.max(Math.abs(dx) - hw, 0), ey = Math.max(Math.abs(dy) - hh, 0);
      if (Math.hypot(ex, ey) > rad) return rest();
      near = true;
      set(Math.round(dx * 10) / 10, Math.round(dy * 10) / 10, '0.15s');
    };
    const move = (e) => {
      px = e.clientX; py = e.clientY;
      // cheap pre-check against the last known box so far-away pointers skip layout reads
      if (!near && last) {
        const rad = 80 + 200;
        if (px < last.left - rad || px > last.right + rad || py < last.top - rad || py > last.bottom + rad) return;
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const refresh = () => { last = el.getBoundingClientRect(); };
    refresh();
    const ro = new ResizeObserver(refresh);
    ro.observe(el);
    addEventListener('scroll', refresh, { passive: true });
    addEventListener('resize', refresh);
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', rest);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener('scroll', refresh);
      removeEventListener('resize', refresh);
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', rest);
      for (const p of ['--lv-magnetic-x', '--lv-magnetic-y', '--lv-magnetic-dur']) el.style.removeProperty(p);
      if (!el.getAttribute('style')) el.removeAttribute('style');
    };
  },
  demo: `<div style="display:flex;gap:48px;align-items:center;justify-content:center;padding:72px 32px;border-radius:16px;background:radial-gradient(120% 140% at 50% 0%,#1d1b2e,#0b0b12);font-family:system-ui,sans-serif">
    <button data-demo-target style="appearance:none;border:0;cursor:pointer;padding:16px 32px;border-radius:999px;background:#fff;color:#111;font:600 16px system-ui,sans-serif"><span style="display:block">Get started</span></button>
    <span style="color:#9a97b4;font-size:14px">move the cursor near the button</span>
  </div>`,
  source: 'no captured spec (cuberto.md: not evidenced); Motion-Primitives magnetic',
  credits: [{ name: 'Motion-Primitives', url: 'https://github.com/ibelick/motion-primitives', license: 'MIT', use: 'technique reference (magnetic)' }],
});
