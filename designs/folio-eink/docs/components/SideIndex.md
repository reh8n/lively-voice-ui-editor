# SideIndex

A table of contents for the margin: roman numerals, serif chapter titles and page numbers, like the front of a book.

- Each row: a mono numeral (ink-500), the title in the serif at 15px (ink-700), and the mono page number right-aligned.
- Current chapter: ink-900 text and an em-dash before the numeral — no fill, no bar, no colour.
- Hover lays the highlight wash. Rows are radius-1 and 8px tall-padded so they're easy to tap.
- Use `aria-current="true"` on the current item and real links (`href`) in production.

The consumer provides the chapter list, page numbers and the current chapter.
