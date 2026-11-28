Liquid Glass is a material, not a colour scheme: every surface is a thick, curved pane that bends the world behind it. The world, here, is the Earth on deep space.

## Principles

- **Glass needs a world.** Always lay surfaces over `.lg-backdrop` with `.lg-backdrop__globe` (the `earth-globe` asset on `space-ground`, haloed by `space-haze`). Glass over flat colour is forbidden.
- **Bend at the edge, calm in the middle.** Refraction lives in the bezel (`glass-bezel`, `glass-refraction`); the centre stays flat so text sits still. Position cards so an edge crosses the globe's limb or a cloud band.
- **Light comes from the top-left.** `glass-rim` is brightest there; `glass-caustic` pools bottom-right. Never flip it.
- **Legibility over spectacle.** Any glass carrying text is `regular` or `frost` and gets `glass-tint`; `clear` is for lenses and chrome only.

## Liquid behaviour

- **Glass merges like water.** `GlassBox`es in the same group pull together inside `liquid-range`, bridge on contact and wobble to rest. Pulled apart, the bridge necks into an hourglass and pinches off (`liquid-bond`, `liquid-break`). Groups are how you decide what can merge with what. `LiquidToolbar` is the same behaviour shaped as a bar.
- **One body.** Merged glass is one continuous surface, with no seams, and a box's content deforms exactly with its glass.
- **Smooth joins.** Every join is a round fillet that meets its edges without a crease, and joins never bulge past a flat edge.
- **Still water.** Merged glass at rest goes flat: flush edges become one straight line and covered corners square off. It only wobbles while something is moving.
- **Solid content.** Glass never passes through glass in its group: a dragged piece stops at contact and squashes.
- **Everything springs.** Presses, resizes and slider thumbs settle through a spring set by `liquid-stiffness` and `liquid-damping`: about two visible bounces, never a linear tween. Reduced motion settles them instantly.

## Colour

- Ground: `space-ground`, with `space-haze` as the atmosphere halo. Stars appear in the dark theme only.
- Glass: `glass-fill` (body), `glass-tint` (legibility), `glass-rim` / `glass-rim-soft` (edge), `glass-specular` (pointer bloom), `glass-caustic` (transmitted ocean light).
- Text: `ink` for titles and primary copy, `ink-muted` for body and meta, on `glass-tint` or `space-ground`. Both hold 4.5:1 over the whole globe in both themes (measured at the brightest 0.5% of backdrop pixels under a `regular` card).
- Accents come from the planet: `ocean` for the one emphasised value or link (`on-ocean` on its fill), `land` for live/positive status — always with a word beside the dot — and `sand` for small warm marks.
- Focus: a solid 2px `focus-ring` outline, 3px offset, on every focusable glass.

## Type

Instrument Sans throughout (`--font-sans`, loaded from Google Fonts by the stylesheet). `display` for one hero line per view, `title` for card titles, `heading` inside glass, `body` for copy, `label` for controls and meta, `caption` uppercase for eyebrows. Sentence case everywhere except eyebrows. Tabular numerals for figures.

## Shape and depth

- Corners: `radius-lg` for cards, `radius-md` for controls, `radius-pill` for pills and lenses. Glass is never square.
- Spacing: `space-6` card padding, `space-4` between blocks, `space-2` eyebrow to title.
- Depth comes from `glass-shadow` at rest and `glass-shadow-lifted` while dragged or pressed. No other shadows.
- Motion: a GlassCard lifts with a spring-like ease (`cubic-bezier(.2,.9,.25,1.15)`) over 450ms; everything interactive uses the `liquid` springs. All of it stops under `prefers-reduced-motion`.

## Voice

Calm and observational, like a mission log: "Clear skies over the Andes." Short sentences, real numbers, no exclamation marks, no emoji.

## Iconography

No icon set yet. Status uses a filled dot plus a word.

## Using it

Load `tokens.css`, `components/bundle.css` and `components/bundle.js`. Then call `LiquidGlass.GlassBox`, `LiquidToolbar`, `GlassButton`, `GlassSlider` or `GlassCard`, or use the attributes `data-liquid-field` + `data-glass-box` (with `data-resizable`), `data-liquid-toolbar`, `data-liquid-button` and `data-liquid-glass`. Refraction renders in Chromium; Safari and Firefox get the frosted fallback automatically.
