A pill of liquid glass that squashes like a drop when pressed and springs back with a bounce.

## What you provide

- A `<button class="lg-button">` with a short label (verb first, sentence case), then `LiquidGlass.GlassButton(el, { variant })` or `data-liquid-button="accent|regular"`.
- Sizes: default 44px, `.lg-button--sm` 36px, `.lg-button--icon` square 44px (give it an `aria-label`).

## Variants

| variant | look | use for |
| --- | --- | --- |
| `accent` | ocean glass (`glass-accent`), `on-ocean` text | the one primary action in a view |
| `regular` | tinted glass, `ink` text | everything else |
| `clear` | refraction only | icon-only buttons over imagery; never with a text label |

## Motion

Press flattens and widens the drop (driven by `liquid-stiffness` and `liquid-damping`). Release fires a rebound, taller and narrower, that settles in about two bounces. On hover the button leans a few px toward the pointer. Space and Enter press it like a pointer. Reduced motion turns all of this off.

## Don't

- Don't use more than one `accent` button per view.
- Don't put buttons inside a MagneticField piece expecting them to drag it: buttons never start a drag.
