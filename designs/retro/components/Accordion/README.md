# Accordion

A stack of question-and-answer rows for FAQs. One row opens at a time; the answer drops in over 4 frames and the pixel plus turns to a minus.

- `items` as `[{ title, content }]`; `defaultOpen` takes an index (none open by default).
- Each header is a real button with `aria-expanded` and `aria-controls`, inside an `h3`.
- Questions in the visitor's words, under 60 characters.
