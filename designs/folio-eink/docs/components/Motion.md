# Motion

Folio's motion vocabulary: soft, short, paper-like movements that happen only when the reader acts, built from the duration and easing tokens.

| Motion | Class | Tokens | Use for |
|---|---|---|---|
| Ink reveal | `fo-reveal` (block), `fo-ink-words` (word by word) | dur-reveal, ease-ink | New text appearing: a tab panel, a search result, an opened note. Stagger words 38ms; cap at ~40 words. |
| Handwriting | `fo-write` | dur-write, ease-ink | A margin note appearing as if written, left to right. |
| Pen stroke | `fo-draw` on an SVG whose paths have `pathLength="1"` | dur-draw, ease-ink | Underlines, circles and arrows drawing on. Chain with `--delay`. |
| Page turn | `fo-leaf.is-turning` (see Reader) | dur-turn, ease-page | Moving to the next spread. The leaf rotates on the spine with a soft shade. |
| E-ink refresh | `fo-eink` + a `fo-eink__flash` child | dur-refresh | A full page change, chapter jump or theme switch: black–white flicker, then the new page. |
| Ghosting | a `fo-ghost` copy of the old content | dur-ghost | A partial refresh: the previous page lingers faintly, then clears. |
| Quick refresh | `fo-refresh` | dur-refresh | A card changing its content in place. |
| Press | `fo-press`, built into buttons | dur-press | Anything pressable sinks 1px; buttons also flash inverted for 140ms and play a haptic (see Haptics). |
| Arrivals | dialogs, slips | dur-sheet, ease-page | A sheet laid on the page: 8–14px rise and fade. Leaving uses dur-tick. |
| Scribble | `fo-scribble` | — | Loading. The only motion that loops; show it after 400ms, never longer than needed. |

Rules:

- Motion answers an action: no autoplay, parallax, bounces, springs or attention-seeking loops.
- One motion at a time per region. A page turn doesn't also reveal words.
- The full e-ink refresh is an event: use it for big changes, at most once per action.
- Under `prefers-reduced-motion` every animation stops: strokes and handwriting appear complete, refreshes become instant swaps, the page turn becomes a cut.

The consumer triggers motion by adding the class (or the flash or ghost element) at the moment of change, and removes it on `animationend`.
