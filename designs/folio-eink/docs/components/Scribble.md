# Scribble

Folio's loading indicator: a pencil line that draws itself, then lifts away, on a loop.

- An SVG path with `pathLength="1"` in ink-700 at stroke-pen; 64×20 default, 32×10 compact (inside buttons).
- The only looping motion in Folio. Show it only after 400ms of waiting, with a plain label of what is happening ("Syncing your notebooks…").
- Under reduced motion it shows as a still line; the label carries the meaning.
- Never a spinner, progress ring or skeleton shimmer. If progress is known, use ReadingProgress's track instead.

The consumer provides the label and when to show it.
