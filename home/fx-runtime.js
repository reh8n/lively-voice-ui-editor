/* Lively effects runtime (standalone, no dependencies).
   Load this once, then any effect file. Put an effect on an element with
   data-lv-fx="effect-name" (space-separate several). Tune it with CSS variables:
   --lv-fx-strength (1 = normal), --lv-fx-speed (1 = normal; 2 = twice as long),
   --lv-fx-color, plus the effect's own --lv-<effect>-* variables. */
(() => {
  if (window.Lively && window.Lively.component) return;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FX = {};

  function registerVars(vars) {
    for (const [name, [syntax, initialValue]] of Object.entries(vars)) {
      try { CSS.registerProperty({ name, syntax, inherits: true, initialValue }); } catch { /* already registered */ }
    }
  }
  registerVars({ '--lv-fx-in': ['<number>', '1'], '--lv-fx-strength': ['<number>', '1'], '--lv-fx-speed': ['<number>', '1'], '--lv-fx-color': ['<color>', '#8b6cff'] });

  const style = document.createElement('style');
  style.id = 'lively-fx';

  // Start or stop each effect's JS as its name appears on or leaves an element
  function sync(el) {
    const want = new Set((el.getAttribute('data-lv-fx') || '').split(' ').filter((n) => FX[n] && FX[n].setup));
    const have = (el._lvFx ||= new Map());
    for (const [n, stop] of have) if (!want.has(n)) { if (stop) stop(); have.delete(n); }
    for (const n of want) if (!have.has(n)) have.set(n, FX[n].setup(el, { reduced: REDUCED }) || null);
  }
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'attributes') sync(m.target);
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.hasAttribute('data-lv-fx')) sync(n);
        for (const k of n.querySelectorAll('[data-lv-fx]')) sync(k);
      }
    }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-lv-fx'] });

  function component(def) {
    FX[def.name] = def;
    registerVars(def.vars || {});
    style.textContent = Object.values(FX).map((d) => d.css || '').join('\n');
    if (!style.isConnected) (document.head || document.documentElement).append(style);
    for (const el of document.querySelectorAll(`[data-lv-fx~="${def.name}"]`)) sync(el);
  }

  window.Lively = { component, effects: () => Object.values(FX) };
})();
