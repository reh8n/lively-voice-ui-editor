// Deck swap: hovering a stack of cards sends the top card sideways and tilted while the next comes forward, then they settle swapped.
// Technique: WAAPI on translate/rotate/z-index of the children only; final order is stored as inline z-index + a small stack offset.
// Motion numbers (±80px, ±6deg, z-index swap at the midpoint) from library/specs/vercel.md (component 2); code is original.
Lively.component({
  name: 'deck-swap',
  label: 'Deck swap',
  category: 'hover',
  vibe: ['playful', 'techy', 'minimal'],
  example: 'swap the cards on hover',
  match: /\b(deck swap|shuffle (?:the )?cards?|card stack|card deck|swap (?:the )?cards?(?: on hover)?)\b/,
  target: 'self',
  vars: {
    '--lv-deck-peek': ['<length>', '80px'],
    '--lv-deck-tilt': ['<angle>', '6deg'],
  },
  css: ``,
  setup(el, ctx) {
    const kids = [...el.children].filter((c) => c.nodeType === 1 && getComputedStyle(c).display !== 'none');
    if (kids.length < 2) return () => {};
    const keys = ['translate', 'rotate', 'zIndex', 'transition'];
    const attr = kids.map((c) => c.getAttribute('style'));
    const saved = kids.map((c) => Object.fromEntries(keys.map((p) => [p, c.style[p]])));
    const r0 = kids[0].getBoundingClientRect(), r1 = kids[1].getBoundingClientRect();
    const ov = Math.max(0, Math.min(r0.right, r1.right) - Math.max(r0.left, r1.left)) * Math.max(0, Math.min(r0.bottom, r1.bottom) - Math.max(r0.top, r1.top));
    const stacked = ov > 0.4 * Math.min(r0.width * r0.height, r1.width * r1.height);
    const n = kids.length;
    let order = kids.map((_, i) => i); // order[0] is the top card
    const num = (name, d) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || d;
    const base = (rank) => ({ translate: `${rank * 8}px ${rank * -6}px`, rotate: '0deg', zIndex: String(n - rank) });
    const apply = () => order.forEach((i, rank) => Object.assign(kids[i].style, base(rank)));
    const anims = [];
    const cleanAnims = () => { anims.forEach((a) => a.cancel()); anims.length = 0; };
    let cycleBusy = false;

    const cycle = () => {
      if (cycleBusy) return;
      const peek = num('--lv-deck-peek', 80) * num('--lv-fx-strength', 1) * num('--lv-fx-in', 1);
      const tilt = num('--lv-deck-tilt', 6) * num('--lv-fx-strength', 1) * num('--lv-fx-in', 1);
      const dur = 700 * num('--lv-fx-speed', 1);
      const old = order.map((_, rank) => base(rank));
      const prev = order.slice();
      order = [...order.slice(1), order[0]];
      apply();
      if (ctx.reduced) return;
      cycleBusy = true;
      prev.forEach((i, oldRank) => {
        const newRank = order.indexOf(i);
        const a = old[oldRank], b = base(newRank);
        const opt = { duration: dur, easing: 'ease-in-out' };
        let frames;
        if (oldRank === 0) {
          frames = [
            { translate: a.translate, rotate: a.rotate, zIndex: a.zIndex, offset: 0 },
            { translate: `${-peek}px ${rank0y(a)}px`, rotate: `${-tilt}deg`, zIndex: a.zIndex, offset: 0.49 },
            { translate: `${-peek}px ${rank0y(a)}px`, rotate: `${-tilt}deg`, zIndex: b.zIndex, offset: 0.51 },
            { translate: b.translate, rotate: b.rotate, zIndex: b.zIndex, offset: 1 },
          ];
        } else if (oldRank === 1) {
          frames = [
            { translate: a.translate, rotate: a.rotate, offset: 0 },
            { translate: `${peek}px ${rank0y(a)}px`, rotate: `${tilt}deg`, offset: 0.5 },
            { translate: b.translate, rotate: b.rotate, offset: 1 },
          ];
        } else frames = [{ translate: a.translate, rotate: a.rotate }, { translate: b.translate, rotate: b.rotate }];
        const anim = kids[i].animate(frames, opt);
        anims.push(anim);
        anim.onfinish = () => { if (anims.every((x) => x.playState === 'finished')) { cleanAnims(); cycleBusy = false; } };
      });
    };
    const rank0y = (a) => parseFloat(a.translate.split(' ')[1]) || 0;

    // Normal flow: the hovered child lifts and tilts toward the cursor side.
    const tiltTo = (e) => {
      const c = kids.find((k) => k.contains(e.target));
      kids.forEach((k) => {
        if (k !== c) { k.style.translate = saved[kids.indexOf(k)].translate; k.style.rotate = saved[kids.indexOf(k)].rotate; k.style.zIndex = saved[kids.indexOf(k)].zIndex; return; }
        const r = k.getBoundingClientRect();
        const side = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        const s = num('--lv-fx-strength', 1) * num('--lv-fx-in', 1);
        k.style.translate = `${side * 6 * s}px ${-8 * s}px`;
        k.style.rotate = `${side * 3 * s}deg`;
        k.style.zIndex = '1';
      });
    };
    const rest = () => kids.forEach((k, i) => { k.style.translate = saved[i].translate; k.style.rotate = saved[i].rotate; k.style.zIndex = saved[i].zIndex; });

    if (stacked) {
      apply();
      kids.forEach((k) => (k.style.transition = 'none'));
      el.addEventListener('pointerenter', cycle);
    } else {
      if (!ctx.reduced) kids.forEach((k) => (k.style.transition = 'translate .35s cubic-bezier(.2,.8,.2,1), rotate .35s cubic-bezier(.2,.8,.2,1)'));
      el.addEventListener('pointermove', tiltTo);
      el.addEventListener('pointerleave', rest);
    }
    return () => {
      el.removeEventListener('pointerenter', cycle);
      el.removeEventListener('pointermove', tiltTo);
      el.removeEventListener('pointerleave', rest);
      cleanAnims();
      kids.forEach((k, i) => {
        if (attr[i] === null) k.removeAttribute('style'); else k.setAttribute('style', attr[i]);
      });
    };
  },
  demo: `<div data-demo-target style="position:relative;width:260px;height:170px;margin:20px 60px;font:14px/1.5 system-ui,sans-serif;color:#e8e8f0"><div style="position:absolute;inset:0;padding:20px;border-radius:16px;background:linear-gradient(180deg,#0000 30%,#000c),url(/lively/components/media/fjord.jpg) center/cover;display:flex;flex-direction:column;justify-content:flex-end;box-sizing:border-box;border:1px solid rgba(255,255,255,.12)"><b>Sandbox</b><br><span style="opacity:.6">Isolated environments in a click.</span></div><div style="position:absolute;inset:0;padding:20px;border-radius:16px;background:linear-gradient(180deg,#0000 30%,#000c),url(/lively/components/media/aurora.jpg) center/cover;display:flex;flex-direction:column;justify-content:flex-end;box-sizing:border-box;border:1px solid rgba(255,255,255,.12)"><b>Preview</b><br><span style="opacity:.6">Every push gets a URL.</span></div><div style="position:absolute;inset:0;padding:20px;border-radius:16px;background:linear-gradient(180deg,#0000 30%,#000c),url(/lively/components/media/coast.jpg) center/cover;display:flex;flex-direction:column;justify-content:flex-end;box-sizing:border-box;border:1px solid rgba(255,255,255,.12)"><b>Rollback</b><br><span style="opacity:.6">Undo with one command.</span></div></div>`,
  source: 'vercel.com — library/specs/vercel.md#2',
  credits: [],
});
