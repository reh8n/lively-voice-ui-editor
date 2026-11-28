# ReadingProgress

Where you are in a book: a hairline track with chapter ticks, a page count and time left.

- Track: 2px rule-200 with graphite tick marks at each chapter; fill in ink-900 that eases forward (dur-reveal, ease-ink).
- Meta row in the folio style (mono, uppercase, ink-500): page on the left ("P. 042 / 310"), chapter and time left on the right.
- Sits at the foot of the reader, below the folio line. Never a percentage, never a spinner-like ring.
- If it's interactive (scrubbing), give it `role="slider"` with page values, or pair it with a range input as in the preview.

The consumer provides the current page, total and chapter boundaries.
