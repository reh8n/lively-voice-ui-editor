/* Library preview shim: load first in a preview frame. The preview runs for a moment so it
   shows a real frame, then freezes (animation frames, timers, CSS/Web animations, videos)
   until the Library says its card is hovered: postMessage({ lvPreview: 'play' | 'pause' }).
   window.__lvSettle(ms) starts the countdown to the first freeze. */
(() => {
  if (window.__lvPreview) return;
  const realRaf = window.requestAnimationFrame.bind(window);
  const realCaf = window.cancelAnimationFrame.bind(window);
  const realST = window.setTimeout.bind(window);
  const realNow = performance.now.bind(performance);
  let paused = false, hot = false, pausedAt = 0, offset = 0, n = 0;
  const live = new Map(); // our id -> real id
  const held = new Map(); // our id -> frame callback waiting for play
  const pending = []; // timeouts that came due while paused
  let frozen = [];

  performance.now = () => realNow() - offset - (paused ? realNow() - pausedAt : 0);
  window.requestAnimationFrame = (cb) => {
    const id = ++n;
    const run = (t) => {
      if (paused) { live.delete(id); held.set(id, run); return; }
      live.delete(id);
      cb(t - offset);
    };
    live.set(id, realRaf(run));
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    if (live.has(id)) realCaf(live.get(id));
    live.delete(id); held.delete(id);
  };
  window.setTimeout = (fn, ms, ...a) => typeof fn !== 'function' ? realST(fn, ms, ...a)
    : realST(() => (paused ? pending.push(() => fn(...a)) : fn(...a)), ms);
  const realSI = window.setInterval.bind(window);
  window.setInterval = (fn, ms, ...a) => typeof fn !== 'function' ? realSI(fn, ms, ...a)
    : realSI(() => { if (!paused) fn(...a); }, ms);

  const css = document.createElement('style');
  css.textContent = '*,*::before,*::after{animation-play-state:paused!important}';

  function pause() {
    if (paused) return;
    paused = true; pausedAt = realNow();
    frozen = document.getAnimations().filter((x) => x.playState === 'running');
    for (const x of frozen) x.pause();
    for (const v of document.querySelectorAll('video')) if (!v.paused) { v.pause(); frozen.push({ play: () => v.play() }); }
    (document.head || document.documentElement).append(css);
    dispatchEvent(new Event('lv-preview-pause'));
  }
  function play() {
    if (!paused) return;
    paused = false; offset += realNow() - pausedAt;
    css.remove();
    for (const x of frozen) try { x.play(); } catch { /* removed */ }
    frozen = [];
    for (const [id, run] of held) live.set(id, realRaf(run));
    held.clear();
    for (const f of pending.splice(0)) f();
    dispatchEvent(new Event('lv-preview-play'));
  }

  addEventListener('message', (e) => {
    const m = e.data && e.data.lvPreview;
    if (m === 'play') { hot = true; play(); }
    else if (m === 'pause') { hot = false; pause(); }
  });
  window.__lvSettle = (ms = 1200) => realST(() => { if (!hot) pause(); }, ms);
  window.__lvPreview = { play, pause, get hot() { return hot; }, get paused() { return paused; } };
})();
