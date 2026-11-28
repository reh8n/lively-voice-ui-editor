# Slip

A small paper slip that confirms an action, slides up into view, and leaves on its own.

- paper-100, hairline outline, radius-1, shadow-lift. One line of ui-body plus at most one quiet action (usually Undo).
- Arrives with `fo-slip-in` — a 14px rise with a hint of tilt, like a note slid across a desk (dur-sheet, ease-page). Leaves with `is-leaving` after about 4 seconds, or on its action.
- Bottom-centre on phones, bottom-left on larger screens; one at a time — a new slip replaces the old.
- Never for errors that need a decision (use Dialog) or that block the work (inline field help). `role="status"`.

The consumer provides the message, the optional action and the timing.
