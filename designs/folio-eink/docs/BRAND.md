# Folio

A digital study sanctuary on electronic paper. Folio is a minimalist, tactile design system for interfaces that should feel like writing in a premium e-ink notebook — calm, intellectual and distraction-free — rather than like browsing a website. Think reMarkable and Kindle Scribe, Japanese stationery, and the margins of a well-typeset academic journal.

## Principles

1. **The page is the interface.** Content sits on paper; chrome recedes. If an element isn't helping someone read, write or find their place, remove it.
2. **Ink, not light.** Colour comes from ink on paper: warm ivory, charcoal, faded graphite and one sepia pen. No glows, no saturated hues, no gradients.
3. **Lines, not boxes.** Hairlines, rules and margins organise the page. A border beats a shadow; whitespace beats a border.
4. **Stillness.** Nothing moves unless the reader moved it. Transitions are soft and short; refreshes are honest and brief.
5. **Every mark intentional.** Each element should look placed by hand, the way a typesetter places a running head.

## Content fundamentals

The voice is a thoughtful librarian: quiet, precise, warm, never chirpy.

- Sentence case everywhere. No exclamation marks, no emoji.
- Write in the reader's world: *pages, notebooks, margins, chapters* — not *items, entities, workspaces*.
- Verbs first on actions: "Save to notebook", "Turn page", "Tear out page". Not "OK", "Submit", "Delete item".
- Metadata is spare and specific: "Edited Tuesday", "18 pages", "P. 042 — Ch. III".
- Errors explain the fix in one calm sentence: "The first page must come before the last."
- Empty states read like a blank page, not like a failure: "Begin writing…"

## Visual foundations

### Colour

Two themes from one palette: **Paper** (default, warm ivory) and **Night ink** (unlit graphite, for reading in the dark). Both are near-monochrome.

| Role | Token | Notes |
|---|---|---|
| Sheet | `paper-000` | Page ground, with grain |
| Leaf | `paper-100` | Cards, inputs, dialogs |
| Pressed | `paper-200` | Sunken and selected states |
| Wash | `highlight` | Hover, selection, highlighted passages |
| Rules | `rule-200`, `hairline-300` | Decorative lines only |
| Control edge | `graphite-400` | Borders a person must see (3:1) |
| Text | `ink-900` › `ink-700` › `ink-500` | Body › secondary › metadata (all ≥ 4.5:1) |
| Pen | `sepia` | Annotations only; one mark per view |
| Proof red | `oxide` | Errors and destructive actions only |

Never introduce a new hue for decoration. If two things must be told apart, use ink weight (900/700/500), a rule, or space.

### Typography

An academic journal set by a careful typographer.

- **Newsreader** (serif, with optical sizes) for everything that is read: `display`, `title`, `heading`, `reading`, `quote`. Reading text is 18/29 at a 60–72 character measure.
- **IBM Plex Sans** for everything that is operated: `ui-body`, `ui-label`, `caption`.
- **Caveat** for the `annotation` hand, in sepia, in the margins only.
- **IBM Plex Mono** for `folio` running heads and page numbers, uppercase with 0.08em tracking.

All four are Google Fonts, loaded by `dist/folio.css`. One display line per page; never more than three sizes in one view.

### Layout

- Spacious and structured, like a notebook spread. Page top margin `space-18`; side margins `space-12` on tablet, `space-6` on phone.
- Keep an outer **margin column** (`space-18` or wider) for annotations, page numbers and line marks.
- Separate sections with `space-12` and a `hairline-300` rule, not with cards.
- Square corners on pages (`radius-0`); a 2px soften (`radius-1`) on controls and cards; pills (`radius-pill`) for tags only.

### Texture

`paper-000` carries a very faint fractal-noise grain (`.fo-grain`, 7% opacity). Grain lives on the sheet only — never on cards, buttons or text. Shadows are nearly absent: `shadow-rest` for a resting card, `shadow-lift` only for dialogs and menus.

### Motion

Restrained, e-ink-inspired, and off under `prefers-reduced-motion`. Motion only answers something the reader did. Timings live in the `duration` tokens (`dur-press` 120ms to `dur-ghost` 1400ms) and the curves in `easing` (`ease-ink`, `ease-page`, `ease-settle`); the **Motion** card lets you try every one.

- **Ink reveal**: new text settles in from a faint blur, as a block (`fo-reveal`) or word by word (`fo-ink-words`, 38ms apart).
- **Handwriting**: margin notes write themselves left to right (`fo-write`); arrows, underlines and circles draw on as pen strokes (`fo-draw`).
- **Page turn**: in the Reader, the right page rotates on the spine with a soft shade crossing it (`dur-turn`, `ease-page`).
- **E-ink refresh**: for big jumps, a black–white flicker over the region and the new page underneath (`fo-eink__flash`, 480ms). For small changes, a **ghost** of the old page lingers faintly and clears (`fo-ghost`).
- **Tactile press**: anything pressable sinks 1px into the paper (`fo-press`, `shadow-press`); buttons flash inverted for 140ms after a tap, like an e-ink reader acknowledging it; toggles stretch toward where they're going and click into place; ticks draw in.
- **Haptics**: every tap is also felt on phones. There are seven short patterns (`haptic` tokens): tick, press, confirm, turn, refresh, warn and hold. `dist/folio.js` plays them automatically, or call `Folio.haptic(name)`. Haptics only confirm what a person did, never buzz on their own, and always come with a visual response.
- **Arrivals**: dialogs and slips are laid on the page with a short rise; slips tilt slightly, like a note slid across a desk.
- **Loading**: a pencil scribble (`fo-scribble`), the only loop, shown after 400ms.
- Never: slides between pages, bounces, springs, parallax, skeleton shimmers or autoplay.

## Iconography

No icon set is bundled yet. Use thin outline icons drawn at `stroke-pen` (1.25px) with round caps in `ink-900` — for example Lucide at `stroke-width="1.25"`, 20px. No filled or duotone icons, no colour in icons, and always pair an icon with a label unless the meaning is universal (close, back, search).

## Components

- **Reading:** Reader (two-page spread with page turns), ReadingProgress
- **Surfaces:** Card, Dialog
- **Inputs:** TextField, RuledArea, SearchField, Checkbox, Toggle
- **Navigation:** Tabs, SideIndex
- **Marks:** Annotation, Tag
- **Feedback:** Slip, Scribble, Haptics
- **Actions:** Button
- **Motion:** every animation, playable

Each is a set of `fo-` classes in `dist/folio.css` that read only the tokens. `dist/folio.js` (no dependencies) adds haptics, the tap flash and hold-to-confirm; live demos sit in `demo/components/` and guidelines in `docs/components/`.

## Avoid

Bright accent colours, gradients, glassmorphism, emoji, drop-shadowed floating cards, coloured left-border cards, dense dashboards, and anything that blinks.

## Notes

Folio was made from a written brief, with no existing brand files: there is no logo, so the name is set in Newsreader. All colours were chosen for the brief and checked for 4.5:1 text contrast (3:1 for control edges) in both themes.
