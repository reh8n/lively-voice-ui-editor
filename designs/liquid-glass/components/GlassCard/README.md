A floating surface of liquid glass that bends, frosts and catches light from whatever sits behind it.

Use GlassCard for glass that stays where it's placed. For boxes that move, merge or resize, use **GlassBox**: it's the same material as one liquid body.

## What you provide

- **An element** to turn into glass: `LiquidGlass.GlassCard(el, { variant })`, or declaratively `<article data-liquid-glass="regular">`. Size it yourself; the refraction map rebuilds on resize.
- **Something behind it.** Glass over a flat colour is just a grey box. Place cards over `.lg-backdrop` with the Earth, or over imagery.
- **Content**, using the card parts: `.lg-card` (padding `space-6`, gap `space-4`), `.lg-card__eyebrow`, `.lg-card__title`, `.lg-card__body`, `.lg-card__meta` with `.lg-card__status` (always a word, e.g. "Live") and `.lg-card__value` (one `ocean` figure).

## Variants

| variant | blur | tint | use for |
| --- | --- | --- | --- |
| `clear` | `glass-blur-clear` | none | lenses, floating controls, chrome with no body text |
| `regular` | `glass-blur` | `glass-tint` | default; any card with text |
| `frost` | `glass-blur-frost` | `glass-tint` | sheets and long reading |

## Do

- Let the card overlap an edge in the backdrop (the globe's limb, a cloud band): that is where the bezel refraction reads.
- Keep corners at `radius-lg` or larger; pills and discs (`radius-pill`) make the best lenses.
- Add `.is-lifted` while dragging or pressing: it scales 2.5% and deepens to `glass-shadow-lifted`.

## Don't

- Don't put body text on `clear` glass: without `glass-tint` it fails contrast over clouds.
- Don't nest glass in glass, or stack more than two cards over the same spot.
- Don't add borders or a coloured accent edge: the rim is the border.

## Under the hood

An SVG filter per card, used as its `backdrop-filter`: a displacement map (red = x, blue = y) that is neutral in the flat centre and ramps across the bezel, run three times at slightly different strengths for the red, green and blue channels (`glass-dispersion`), then blurred, saturated 1.8× and lifted 4%. The rim (`::before`) and specular bloom (`::after`) are CSS. Safari and Firefox don't render SVG filters in `backdrop-filter`; there the card falls back to blur, rim and specular automatically.
