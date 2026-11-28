# Folio — E-Ink Design System & Digital Paper UI Kit

![Folio e-ink design system: the word Folio in a serif beside ink, graphite and sepia paper blocks crossed by ruled notebook lines](assets/folio-cover.png)

**Folio is an open-source e-ink design system for calm, paper-like web interfaces.** It is a minimalist CSS UI kit with design tokens, a light *Paper* theme and a dark *Night ink* theme, 17 components, e-ink refresh and page-turn animations, and haptic feedback. It is inspired by e-paper tablets such as reMarkable and Kindle Scribe, and by Japanese stationery.

Use it for reading apps, e-reader interfaces, note-taking and journaling tools, study apps, documentation sites, or any product that should feel like writing on electronic paper instead of browsing a website.

- **No framework, no build step.** One CSS file and one small JavaScript file (no dependencies). Works with plain HTML, React, Vue, Svelte, Astro or anything else that renders HTML.
- **Design tokens** in JSON and CSS custom properties: colour, typography, spacing, radius, shadow, stroke, motion duration, easing and haptic patterns.
- **Accessible by default.** Text contrast is at least 4.5:1 and control edges at least 3:1 in both themes, focus rings are visible, ARIA roles are documented, and all motion stops under `prefers-reduced-motion`.
- **Live demos** of every component: open `index.html`.

## Contents

- [Quick start](#quick-start)
- [Screenshots](#screenshots)
- [Components](#components)
- [Design tokens](#design-tokens)
- [Motion and e-ink animations](#motion-and-e-ink-animations)
- [Haptic feedback](#haptic-feedback)
- [Files](#files)
- [Browser support](#browser-support)
- [License](#license)

## Quick start

Download the latest zip from [Releases](https://github.com/reh8n/folio-eink-design-system/releases/latest), or clone the repo:

```bash
git clone https://github.com/reh8n/folio-eink-design-system.git
```

Add the stylesheet and the script to your page:

```html
<link rel="stylesheet" href="dist/folio.css">
<script src="dist/folio.js" defer></script>

<body class="fo-grain">
  <article class="fo-card">
    <div class="fo-card__folio">P. 042 — Ch. III</div>
    <h3 class="fo-card__title">On deep reading</h3>
    <p class="fo-card__body">Twelve highlights and two margin notes.</p>
  </article>
  <button class="fo-btn fo-btn--primary">Save to notebook</button>
</body>
```

`folio.css` includes the tokens, the Google Fonts import (Newsreader, IBM Plex Sans, IBM Plex Mono, Caveat) and every component. If you only want the variables, use `dist/tokens.css`.

**Themes.** Set `data-theme="paper"` or `data-theme="night"` on `<html>`. With neither set, Folio follows the system's light or dark mode.

## Screenshots

| Reader with a page turn | Night ink theme |
|---|---|
| ![E-ink reader component mid page turn, the right page folding over the spine](assets/reader-page-turn.png) | ![Two-page reader in the dark Night ink theme](assets/reader-night-ink.png) |

![Buttons: primary, outline, quiet, danger, sizes, icon buttons, a pen/pencil/highlighter toolbar and hold-to-confirm, with a strip showing the haptic pattern](assets/buttons-haptics.png)

![Motion gallery: word-by-word ink reveal, handwriting, pen strokes, e-ink refresh with ghosting, tactile press, and arrivals](assets/motion.png)

![Margin annotation in sepia handwriting with a highlighted and underlined passage](assets/annotation.png)

## Components

All components are plain CSS classes prefixed `fo-`. Guidelines for each are in [`docs/components`](docs/components), and live demos are in [`demo/components`](demo/components).

| Group | Component | What it is |
|---|---|---|
| Reading | [Reader](docs/components/Reader.md) | Two-page book spread with a 3D page turn and a full e-ink refresh for jumps |
| Reading | [ReadingProgress](docs/components/ReadingProgress.md) | Hairline progress bar with chapter ticks, page count and time left |
| Actions | [Button](docs/components/Button.md) | Primary, outline, quiet, danger, sizes, icon buttons, on/off, toolbar, busy and hold-to-confirm |
| Surfaces | [Card](docs/components/Card.md) | Paper card with a folio line, serif title and foot |
| Surfaces | [Dialog](docs/components/Dialog.md) | A sheet laid over the page to confirm one thing |
| Inputs | [TextField](docs/components/TextField.md) | Underline text input with label, help and error |
| Inputs | [RuledArea](docs/components/RuledArea.md) | Ruled notebook textarea with a margin line |
| Inputs | [SearchField](docs/components/SearchField.md) | Search with highlighted matches that ink in |
| Inputs | [Checkbox](docs/components/Checkbox.md) | Pen-drawn checklist item that strikes through when done |
| Inputs | [Toggle](docs/components/Toggle.md) | Switch that clicks into place |
| Navigation | [Tabs](docs/components/Tabs.md) | Underline tabs with an ink reveal |
| Navigation | [SideIndex](docs/components/SideIndex.md) | Table of contents with numerals and page numbers |
| Marks | [Annotation](docs/components/Annotation.md) | Handwritten margin notes, highlighter and wavy underline |
| Marks | [Tag](docs/components/Tag.md) | Pill labels |
| Feedback | [Slip](docs/components/Slip.md) | Toast notification styled as a paper slip |
| Feedback | [Scribble](docs/components/Scribble.md) | Loading indicator drawn as a pencil line |
| Motion | [Motion](docs/components/Motion.md) and [Haptics](docs/components/Haptics.md) | Every animation and haptic pattern, playable |

The full brand book (principles, voice, colour, typography, layout, texture, motion and iconography) is in [`docs/BRAND.md`](docs/BRAND.md).

## Design tokens

Tokens live in [`dist/tokens.json`](dist/tokens.json) and compile to CSS custom properties in [`dist/tokens.css`](dist/tokens.css).

| Family | Examples |
|---|---|
| Colour (2 themes) | `--paper-000` ivory sheet, `--ink-900` charcoal, `--graphite-400` control edges, `--sepia` pen ink, `--oxide` errors |
| Typography | Newsreader serif for reading, IBM Plex Sans for interface, Caveat for handwriting, IBM Plex Mono for page numbers; classes such as `.fo-text-reading` and `.fo-text-folio` |
| Spacing | `--space-1` (4px) to `--space-18` (72px) |
| Radius, shadow, stroke | `--radius-1`, `--shadow-rest`, `--shadow-press`, `--stroke-pen` (1.25px) |
| Motion | `--dur-turn`, `--dur-refresh`, `--ease-ink`, `--ease-page` |
| Haptics | `haptic-tick`, `haptic-confirm`, `haptic-warn` and four more patterns |

## Motion and e-ink animations

Motion only happens when the reader does something, and all of it switches off under `prefers-reduced-motion`.

- **Page turn:** the right page rotates on the spine with a soft shade (`.fo-leaf.is-turning`).
- **E-ink refresh:** a black–white flicker over a region for big jumps (`.fo-eink__flash`), or a fading **ghost** of the previous page for small ones (`.fo-ghost`).
- **Ink reveal:** text settles in as a block (`.fo-reveal`) or word by word (`.fo-ink-words`).
- **Handwriting and pen strokes:** notes write themselves on (`.fo-write`); SVG underlines, circles and arrows draw themselves (`.fo-draw`).
- **Tactile press:** controls sink 1px into the paper, and buttons invert for 140ms after a tap, the way an e-reader acknowledges a touch.
- **Loading:** a pencil scribble, the only looping animation.

## Haptic feedback

`dist/folio.js` adds vibration feedback to taps, with no setup:

```js
Folio.haptic("confirm");      // play a pattern by hand
Folio.haptics.set(false);     // let people turn haptics off (remembered per device)
```

| Pattern | Plays on |
|---|---|
| `tick` | Toggles, checkboxes, tabs, toolbar |
| `press` | Ordinary buttons |
| `confirm` | Primary buttons |
| `turn` | Page turns |
| `refresh` | Full e-ink refresh |
| `warn` | Destructive actions and errors |
| `hold` | Each step of hold-to-confirm |

Android browsers play the full pattern through the Vibration API. iPhone Safari has no vibration API, so on iOS 18 and later Folio produces a single system tick. Desktop browsers don't vibrate, so every haptic is paired with a visual response. Override any element with `data-haptic="tick|press|confirm|turn|refresh|warn|none"`, and add hold-to-confirm with `data-hold="1200"`. Types are in [`dist/folio.d.ts`](dist/folio.d.ts).

## Files

```
dist/
  folio.css        tokens + components + font import (use this)
  tokens.css       CSS custom properties only
  components.css   components only
  folio.js         haptics, e-ink tap flash, hold-to-confirm (no dependencies)
  folio.d.ts       TypeScript types for window.Folio
  tokens.json      design tokens as data
docs/
  BRAND.md         brand book and principles
  components/      guidelines for each component
demo/components/   a live demo page per component
index.html         gallery of every demo, with a theme switch
assets/            screenshots and cover image
```

## Browser support

Current Chrome, Edge, Safari and Firefox. The page turn uses CSS 3D transforms, and the tap haptics use the Vibration API on Android and a native switch on iOS 18+.

## License

[MIT](LICENSE) © 2026 Rehan. The fonts are loaded from Google Fonts under the SIL Open Font License.
