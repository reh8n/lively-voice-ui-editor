# Reader

A two-page book spread whose right page turns over on the spine, with a full e-ink refresh for big jumps.

- Structure: `fo-book` holds a left page, the page underneath (the next right page, seen during a turn) and a `fo-leaf` with a front (the current right page) and a back (the next left page). Each page is `fo-book__page`, with a `fo-book__folio` page number at the outer bottom corner.
- **Turn**: add `is-turning` to the leaf (dur-turn, ease-page). On `animationend` move the content along, then remove the class. A soft shade crosses the leaf mid-turn; there is no curl or bounce.
- **Jump** (to the start, a chapter or a search hit): add a `fo-eink__flash` element to the book and swap content about 200ms in, under the flicker.
- Reading text is 17/27 serif; keep each page to what fits without scrolling. On narrow screens show one page and turn the whole sheet.
- Haptics: a turn plays `turn`; a jump plays `refresh` in time with the flicker.
- Click, tap, Enter, Space or → turns the page; the leaf is `role="button"` with a label. Under reduced motion the turn is an instant cut.

The consumer provides pagination (the page text array) and the current position.
