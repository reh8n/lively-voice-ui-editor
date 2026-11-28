# Modal

A dialog over a dithered checker overlay. The overlay fades in over 2 frames and the dialog pops.

- Controlled: pass `open` and `onClose`. Escape, the X button and clicking the overlay all call `onClose`.
- `title` sits in a plum header bar; `actions` go bottom-right, with the confirming action last.
- Focus moves into the dialog on open, Tab is kept inside it, and focus goes back to the trigger on close.
- Use it for confirmations and short forms, never for content people need to read at length.
