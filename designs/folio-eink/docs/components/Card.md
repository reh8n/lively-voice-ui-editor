# Card

A single leaf of paper resting on the sheet: a folio line, a serif title, a short body and an optional foot.

- Ground paper-100, a stroke-hair outline in hairline-300, radius-1, shadow-rest. Padding space-6; cards in a grid sit space-8 apart.
- **Folio** (mono, uppercase, ink-500) gives place: page, chapter, count. **Title** is the heading style in the serif. **Body** is ui-body in ink-700, three lines at most.
- The **foot** is separated by a hairline and holds metadata on the left and one quiet action or a tag on the right.
- When the card's content changes in place, add `fo-refresh` for the restrained e-ink flash (360ms, four steps; off under reduced motion). Use it for page turns, never for routine updates.

Never stack cards on cards, never add a colored left border, never lift a card on hover — paper doesn't float. The consumer provides the text and the foot's action.
