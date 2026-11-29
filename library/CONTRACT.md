# Lively effect component contract

An effect is an animated behaviour Lively adds to an element that already exists on the page ("add a spotlight to these cards"). It never creates page content. Each effect is one file, `lively/components/<name>.js`, with no dependencies, that calls `Lively.component({...})`.

## Shape

```js
Lively.component({
  name: 'spotlight-card',            // kebab-case; also the token in data-lv-fx
  label: 'Spotlight card',
  category: 'hover',                 // hover | scroll | load-in | text | background | cursor
  vibe: ['premium', 'techy'],        // from: premium, playful, minimal, techy, bold, calm, retro
  example: 'add a spotlight to these cards',  // a phrase the user can say
  match: /\b(spotlight|glow (?:that )?follows? the (?:cursor|mouse))\b/,  // lower-case, matched against the transcript
  target: 'self',                    // 'self', or 'children' to apply to each child (e.g. a card grid)
  vars: {                            // the effect's own settings; registered with CSS.registerProperty so they morph
    '--lv-spotlight-size': ['<length>', '320px'],
    // add 'internal' as a third item for variables the effect animates itself (not user settings)
    '--lv-spotlight-angle': ['<angle>', '0deg', 'internal'],
  },
  css: `
    [data-lv-fx~="spotlight-card"] { ... }
  `,
  setup(el, ctx) {                   // optional JS; ctx = { reduced: boolean }
    // add listeners / observers / helper layers
    return () => { /* undo everything setup did */ };
  },
  // Sample markup for the gallery; the effect goes on the element marked data-demo-target.
  // Plain HTML with inline styles and placeholder text; it should look good on a dark stage.
  demo: `<div data-demo-target style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">...</div>`,
  source: 'linear.app — library/specs/linear.md#1',
  credits: [{ name: 'Magic UI', url: 'https://github.com/magicuidesign/magicui', license: 'MIT', use: 'technique reference' }],
});
```

## Shared variables (the host registers these)

| Variable | Type | Meaning |
|---|---|---|
| `--lv-fx-in` | number, 0 to 1 | 0 before the effect is applied and 1 once it is on. The host animates it from 0 to 1 so the effect animates in. **Multiply every visible quantity (opacity, glow alpha, distance, blur) by it.** |
| `--lv-fx-strength` | number, default 1 | Voice "stronger" / "subtler" scales this. Multiply intensity by it. |
| `--lv-fx-speed` | number, default 1 | Duration multiplier. Voice "slower" raises it, "faster" lowers it. Write durations as `calc(2s * var(--lv-fx-speed))`. |
| `--lv-fx-color` | color, default `#8b6cff` | The effect's accent colour. |

Own variables are prefixed `--lv-<short-name>-`.

## Rules

1. **Selectors** are scoped to `[data-lv-fx~="<name>"]` (plus descendants and pseudo-elements). No global selectors and no resets.
2. **Don't change layout.** No changes to width, height, margin, padding, display or position of the element, except `position: relative` + `isolation: isolate` when the element is `static` (set this in `setup` and undo it in cleanup).
3. **Pseudo-elements:** the page may already use `::before` and `::after`. If you need an overlay, `setup` adds a child `<span data-lv-fx-layer="<name>" aria-hidden="true">` and cleanup removes it. Layers use `pointer-events: none`.
4. **Text splitting** (per-letter or per-word effects): keep the original child nodes, and have cleanup put them back exactly. Add `aria-label` with the full text while split.
5. **Animate cheap properties:** `transform`, `opacity`, `filter`, `background-position`, `clip-path`, and custom properties. No animated `box-shadow` on many elements at once, and no layout properties.
6. **Reduced motion:** under `@media (prefers-reduced-motion: reduce)` (and when `ctx.reduced` is true), show a static end state with no movement.
7. **Clean up:** after cleanup, the element and its children are exactly as they were. Remove every listener, observer, rAF loop and added node.
8. **Scroll effects** use `IntersectionObserver` or CSS scroll-driven animations (`animation-timeline: view()`), with an IntersectionObserver fallback where those aren't supported. No scroll listeners that run on every frame.
9. **Pointer effects** throttle to `requestAnimationFrame` and set CSS variables (e.g. `--lv-mx`, `--lv-my`) rather than writing styles directly.
10. **Size:** about 150 lines or fewer (WebGL/physics effects may run to ~250). Plain modern JS (ES2022). No static imports: an effect that needs three.js or matter.js wraps itself in an IIFE, takes its own URL from `document.currentScript.src` at load time, and loads the library on demand from `../vendor/` (dynamic `import()` or a `<script>` tag) with the pinned jsDelivr URL as fallback. Guard any top-level `document` use, because `tools/build-registry.mjs` runs each file in a bare VM. See `lively/vendor/README.md`.
11. **Original code only.** Use the site capture and the open-source references to understand the technique, then write it yourself. Don't paste code from sites. Code from MIT-licensed libraries may be adapted only with a `credits` entry. Libraries marked "Reference only" in `library/sources.md` are for reading, not copying.

## Testing a component

`library/gallery.html` loads `lively.js` and every component, and shows each one on sample elements with sliders for its variables. Check it in Chrome and Safari, with reduced motion on and off, and check that removing the effect leaves the element exactly as it was.
