A row of glass buttons that sit merged into one pill. Drag a button out and it necks off into its own droplet; drop it near the bar and it flows back into place.

## What you provide

- A container of `<button>`s inside a stage (`.lg-backdrop`, or any positioned element with something behind it). Call `LiquidGlass.LiquidToolbar(barEl, { label, variant, onChange })`, or mark the container `data-liquid-toolbar` with an `aria-label`.
- Short labels (one word, sentence case). For toggles use `aria-pressed`: a pressed item shows its label in `ocean`.

## Behaviour

- At rest the bar is one straight capsule, rounded only at its two ends. After an item rejoins or leaves, the bar ripples once and flattens, like water going still.
- Items are laid out touching, so the bonds hold them as one bar. The bar keeps its left edge. When an item leaves, the rest slide together and re-merge.
- **Pull out:** drag an item more than 56px from its slot. Its bridge to the bar stretches into a neck, snaps, and the item floats free. It still works as a button.
- **Drop back:** release within 48px of the bar and the item is inserted where you dropped it. Its neighbours part to make room and it merges back in. `onChange(order)` reports the new order.
- A drag never counts as a click: movement past 6px starts a drag and swallows the click that release would fire.
- The items are native buttons in a `role="toolbar"`: Tab reaches each one, and Enter and Space activate it.

## Don't

- Don't use more than about six items, or put long labels in the bar.
- Don't rely on the order surviving a reload: store it from `onChange` if it matters.
