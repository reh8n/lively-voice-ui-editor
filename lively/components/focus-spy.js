// Focus on scroll: the child nearest a reading band in the middle of the viewport stays at full strength with a
// left accent rule; the others dim. Transitions follow library/specs/arc.md (focus-dimmed scroll-spy list):
// opacity .3s ease, movement .45s cubic-bezier(.16,1,.3,1). The spec's padding growth is replaced by translateX.
// Technique: IntersectionObserver with a thin centred rootMargin band, no scroll listeners.
Lively.component({
  name: 'focus-spy',
  label: 'Focus on scroll',
  category: 'scroll',
  vibe: ['calm', 'minimal', 'premium'],
  example: 'highlight as I scroll',
  match: /\b(focus on scroll|(?:spotlight|highlight|focus)(?: on)? the (?:active|current) (?:item|one|section|row)|dim the others?|scroll[- ]?spy|highlight (?:\w+ )?as i scroll|dim (?:everything|the rest) (?:except|but))\b/,
  target: 'self',
  vars: {
    '--lv-spy-shift': ['<length>', '8px'],
    '--lv-spy-rule': ['<length>', '2px'],
  },
  css: `
    [data-lv-fx~="focus-spy"] > [data-lv-spy] {
      opacity: calc(1 - var(--lv-fx-in) * min(.95, .65 * var(--lv-fx-strength)));
      transition: opacity calc(.3s * var(--lv-fx-speed)) ease, transform calc(.45s * var(--lv-fx-speed)) cubic-bezier(.16, 1, .3, 1);
    }
    [data-lv-fx~="focus-spy"] > [data-lv-spy="on"] {
      opacity: 1;
      transform: translateX(calc(var(--lv-spy-shift) * var(--lv-fx-in)));
    }
    [data-lv-fx~="focus-spy"] > [data-lv-spy] > [data-lv-fx-layer="focus-spy"] {
      position: absolute; left: 0; top: 0; bottom: 0; width: var(--lv-spy-rule); border-radius: 2px;
      background: var(--lv-fx-color); pointer-events: none;
      opacity: 0; transform: scaleY(0); transform-origin: top;
      transition: opacity calc(.3s * var(--lv-fx-speed)) ease, transform calc(.45s * var(--lv-fx-speed)) cubic-bezier(.16, 1, .3, 1);
    }
    [data-lv-fx~="focus-spy"] > [data-lv-spy="on"] > [data-lv-fx-layer="focus-spy"] { opacity: 1; transform: scaleY(1); }
    @media (prefers-reduced-motion: reduce) {
      [data-lv-fx~="focus-spy"] > [data-lv-spy] { transition: none; }
      [data-lv-fx~="focus-spy"] > [data-lv-spy="on"] { transform: none; }
      [data-lv-fx~="focus-spy"] > [data-lv-spy] > [data-lv-fx-layer="focus-spy"] { transition: none; }
    }
  `,
  setup(el, ctx) {
    const items = [...el.children];
    const saved = new Map();
    const layers = [];
    for (const it of items) {
      saved.set(it, it.style.position);
      if (getComputedStyle(it).position === 'static') it.style.position = 'relative';
      const layer = document.createElement('span');
      layer.setAttribute('data-lv-fx-layer', 'focus-spy');
      layer.setAttribute('aria-hidden', 'true');
      it.append(layer);
      layers.push(layer);
      it.setAttribute('data-lv-spy', 'off');
    }
    // Observe against the nearest scrollable ancestor (or the viewport), in a thin band around the middle.
    let root = null;
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
      const o = getComputedStyle(p).overflowY;
      if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) { root = p; break; }
    }
    const inBand = new Set();
    const pick = () => {
      const r = root ? root.getBoundingClientRect() : { top: 0, height: innerHeight };
      const mid = r.top + r.height / 2;
      let best = null, bd = Infinity;
      for (const it of inBand) {
        const b = it.getBoundingClientRect();
        const d = Math.abs(b.top + b.height / 2 - mid);
        if (d < bd) { bd = d; best = it; }
      }
      if (!best) return; // gap between items: keep the last focus
      for (const it of items) it.setAttribute('data-lv-spy', it === best ? 'on' : 'off');
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? inBand.add(e.target) : inBand.delete(e.target);
      pick();
    }, { root, rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    for (const it of items) io.observe(it);
    return () => {
      io.disconnect();
      for (const l of layers) l.remove();
      for (const it of items) {
        it.removeAttribute('data-lv-spy');
        it.style.position = saved.get(it);
        if (!it.getAttribute('style')) it.removeAttribute('style');
      }
    };
  },
  demo: `<div data-demo-target style="width:340px;height:240px;overflow:auto;font:14px/1.5 system-ui,sans-serif;color:#e8e8f0;padding:80px 0"><div style="padding:14px 16px"><b>Spaces are now Profiles</b><div style="opacity:.6">Keep each context separate.</div></div><div style="padding:14px 16px"><b>Keep your tabs in the Sidebar</b><div style="opacity:.6">Everything stays in reach.</div></div><div style="padding:14px 16px"><b>Bring your Pinned Tabs</b><div style="opacity:.6">Favorites come along.</div></div><div style="padding:14px 16px"><b>Folders come along, too</b><div style="opacity:.6">Your structure survives.</div></div><div style="padding:14px 16px"><b>Sync everywhere</b><div style="opacity:.6">Same view on every device.</div></div></div>`,
  source: 'arc.net — library/specs/arc.md#1',
  credits: [],
});
