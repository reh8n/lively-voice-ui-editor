# Button

A pressable pixel block that drops 4px onto its shadow when clicked. Labels are 1–2 uppercase verbs in the pixel face ("START", "SAVE GAME").

- **primary** (plum): the one action the view is for; at most one per view.
- **secondary** (raised surface): everything else.
- **warning** (sun) and **success** (mint): use sparingly for hints and confirmations.
- **danger** (cherry): destructive actions only. Pair it with a secondary "Cancel".
- Sizes `sm`, `md` (default), `lg`. Leave `space-2` of clear room around the button so the notched border and shadow aren't clipped.
- The consumer provides `onClick`, `type` (defaults to `button`) and the label. Disabled buttons lose their shadow and fill with `surface-sunken`.
- The press is the button's only motion: on `:active` it snaps 4px down-right onto its shadow in one frame. No hover animation.
