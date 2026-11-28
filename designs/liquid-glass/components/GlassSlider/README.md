A recessed glass groove with an ocean fill and a droplet thumb that stretches with speed, swells when held, and bounces at either end.

## What you provide

- An empty element: `LiquidGlass.GlassSlider(el, { min, max, step, value, label, format, onChange })`. Show the label and current value yourself, in a row above it (`label` style, value in `ink`, tabular numerals).
- `label` sets the accessible name; `format(v)` sets `aria-valuetext` (e.g. "65%").

## Behaviour

- At rest the thumb is a bright droplet (`glass-rim`). Held, it grows about 40%, turns to clear glass and magnifies the fill beneath it.
- Fast drags stretch the thumb along the track. Dragging past an end rubber-bands it about 12% further, squashed against the wall, and it springs back with an overshoot on release.
- Keyboard: arrows step, PageUp/PageDown move a tenth of the range, Home/End jump to the ends. Focus shows a `focus-ring` outline on the thumb.

## Don't

- Don't put a slider directly on the backdrop with no panel: the groove needs a calm surface. Use it inside a `regular` GlassCard or field piece.
- Don't use it for fewer than about five steps; use buttons instead.
