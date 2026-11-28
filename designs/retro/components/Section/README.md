# Section

A full-width page band with a contained (1120px) heading block and a responsive grid of children.

- `eyebrow`, `title`, `intro` form the heading; `align="left"` left-aligns it (centred by default).
- `tone`: `plain` (default), `sunken` (darker band framed by pixel rules), or `plum` (brand band for a call-to-action). Alternate plain and sunken down a page; use plum once at most.
- Children go into an auto-fit grid (min 240px per column). Pass `grid={false}` to lay them out yourself.
- `id` lets the Navbar link to it (`href: '#pricing'`).
