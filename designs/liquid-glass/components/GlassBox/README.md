The box: a single piece of liquid glass with its content inside. It pulls toward other boxes in its group, merges with them like water droplets, necks apart when pulled away, and can resize from a springy corner grip.

## What you provide

- **A stage** with something behind the glass (usually `.lg-backdrop` + `.lg-backdrop__globe`), marked `data-liquid-field`. Boxes find their stage automatically.
- **Boxes**: absolutely positioned children with `data-glass-box="<group>"`, a `border-radius` (`radius-lg`; `radius-pill` for lenses) and `overflow: hidden`. Add `data-resizable` for the corner grip and `data-variant="clear|regular|frost"` for the group's glass (the first box wins).
- Or in code: `LiquidGlass.GlassBox(el, { group, variant, resizable, minWidth, minHeight, maxWidth, maxHeight })`.

## One body

Each group is drawn as one continuous sheet of glass. A box's content deforms exactly as its part of the sheet does. Merged boxes have no seam: the rim, shadow and refraction run around the outside of the merged shape only, and the edges where two boxes meet stop bending light.

## How it behaves

- **Groups decide who merges.** Boxes in the same group attract and merge. Boxes in different groups pass by each other.
- **Pull:** inside `liquid-range` (60px) the facing edges bulge toward each other and the free box drifts in. On contact a liquid bridge snaps across and wobbles to rest.
- **Solid content:** you can't push a box through another. It stops at contact and squashes slightly.
- **Smooth joins:** wherever pieces meet, the hollow between them fills with a round fillet (radius a quarter of `liquid-bond`) that meets both edges without a crease. Joins only ever fill hollows, so a flat or nearly flat edge never bulges.
- **Still water:** once merged boxes come to rest, they settle like water. Where edges run flush the surface goes perfectly flat, and corners covered by a neighbour square off. Fillets stay only where one box steps past another. The settle runs as one short ripple, and any movement brings the soft, wobbly join back.
- **Stretch, neck, split:** pull a merged box away and the bridge thins into an hourglass (width set by `liquid-bond`), pinches off in the middle, and both halves recoil. The pair won't re-attract until it has been fully apart once.
- **Resize:** drag the corner grip. The box springs to its new size with a bounce, stretches a quarter as far past its limits and springs back, and pushes neighbours along, which then merge with it. Text re-wraps only to the size you set, never mid-bounce.
- **Keyboard:** arrow keys nudge a focused box (Shift for 40px). On the grip, arrow keys resize it.

## Do

- Keep content at least `space-6` from the box's edges: the seam and the neck live there.
- Use one `regular` group for text boxes and a separate `clear` group for lenses.

## Don't

- Don't put body text in a `clear` group.
- Don't put more than about six boxes in one group.
- Don't nest a stage inside glass.
