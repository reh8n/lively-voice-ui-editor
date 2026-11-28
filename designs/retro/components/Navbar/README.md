# Navbar

The sticky top bar: brand on the left, up to 5 links, one call-to-action button. Below 720px it collapses into a pixel hamburger that drops the links down.

- `brand` (text, shown with a plum pixel square), `links` as `[{ label, href, active }]`, `cta` as `{ label, onClick }`.
- Mark the current page with `active`, which draws a full plum underline. Hover underlines grow in 4 frames.
- Link labels are 1 word, uppercase in the pixel face. The CTA is a small primary button and should match the hero's main action.
