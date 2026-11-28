# Checkbox

A pen-drawn square for checklists; checking an item draws a tick and strikes the line through.

- 18px square, stroke-pen border in graphite-400, radius-1. Checked: the border goes ink-900 and a stroke-nib tick draws in (160ms).
- In a to-do list a checked label turns ink-500 and is struck through — done, but still legible. For settings, where checked means "on", drop the strike-through.
- Plays the `tick` haptic when checked.
- Items stack space-3 apart; the label is ui-body and the whole row is clickable.

The consumer provides the label, checked state and change handler.
