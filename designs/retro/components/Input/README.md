# Input

A text field with a notched pixel border and an inset well. Pass `multiline` for a textarea.

- Always give a `label` (pixel face, uppercase, 10px). Placeholders are examples, not labels.
- `hint` sits under the field in `ink-muted`; `error` replaces it and turns the border cherry. Write errors as a plain fix ("That email looks off. Try again.").
- All native input props pass through (`value`, `onChange`, `type`, …); the consumer owns state.
- When an error appears, the field shakes once (4 frames) and its border turns cherry. A new, different error replays the shake; focus and the typed value are kept.
