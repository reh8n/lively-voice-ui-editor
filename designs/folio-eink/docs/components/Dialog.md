# Dialog

A single sheet laid over the page to confirm or collect one thing, then taken away.

- Sheet: paper-100, hairline outline, radius-2 and shadow-lift — the one place a shadow is earned. Max width 420px, padding space-6.
- Scrim: ink-900 at 16% opacity — the page dims like a sheet held above it, never blacks out.
- Arrives with `fo-sheet-in` (8px rise, dur-sheet, ease-page); leaves with `is-closing` (dur-tick).
- Title in the serif heading style asks the question; the body states the consequence; actions are right-aligned with the safe option first and quiet. A destructive action uses the danger button and names the action ("Tear out page").
- `role="dialog"`, `aria-modal`, focus moves to the sheet and returns on close; Esc closes.

The consumer provides the title, body, actions and focus management.
