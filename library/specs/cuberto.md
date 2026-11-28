# Cuberto: motion spec

Source capture: `/Users/rehan/Projects/Lively/library/captures/cuberto/` (viewport 1440x900, page height 13191).
Detected libraries: Lenis (smooth scroll) and video. No GSAP, ScrollTrigger, Three or Framer Motion.

**Magnetic buttons: not evidenced in this capture.** The brief says the site is known for them, but the captured data does not show a pull toward the pointer. Details are in pick 2 below. Confirming this needs per-frame transform data during mousemove, which this capture does not record. Fetching the captured bundle (`cuberto.com/_astro/...js`, listed in `capture.json` `scripts`) would show the actual code. Re-running the capture is not needed for that.

---

## 1. Crosshair-to-dot cursor with inverting blend

- **Category:** cursor
- **What you see:**
  - `hover-01-before.png` and `hover-01-after.png`: a thin white "+" crosshair over an empty black area, with a short grey line above it. This is the only crop where the cursor appears in open space, and it looks like the site's default cursor. Confidence is medium, because the crops are small.
  - `hover-02-after.png`: a solid dot, about 20px across, sits on the pointer over the white "View all projects" pill. The dot is black.
  - `hover-04-after.png`: over the black "Get in touch" pill (after the hover fill) the dot is white.
  - `hover-05-after.png` (email link) and `hover-06-after.png` (phone link): the dot is black over the white pill and inverts over dark areas.
- **Trigger:** the pointer moves onto an interactive element (link or button). The cursor changes from the crosshair to the dot (estimated from frames; the change itself is not captured).
- **What moves:** the dot follows the pointer. The crosshair is replaced while over links. The dot's colour flips against whatever is underneath, so it reads as white over black and black over white.
- **Timing:** not in `capture.json`. Cursor movement and state changes are not recorded in `animations` or `transitions`. Estimated: the dot follows the pointer closely, with a small lerp (about 0.2 to 0.3 per frame).
- **Technique:**
  - Set `cursor: none` on the body.
  - Add a fixed, `pointer-events: none` element at a high z-index with `mix-blend-mode: difference` and a white fill. The difference blend produces the colour flip.
  - Update its `transform` from `mousemove` (optionally lerped in `requestAnimationFrame`).
  - Add a hover class over `a, button` that changes the dot's size or shape.
  - Show the crosshair as an SVG cursor, or as a second element, in the default state.
- **Settings worth exposing:** dot size, blend mode, lerp factor, hover target selector, crosshair on/off, hide on touch devices, dot scale on hover.
- **Vibe tags:** minimal, premium, techy
- **Voice phrases:** "custom cursor", "dot cursor that inverts", "crosshair cursor", "cursor that follows the mouse"
- **Build difficulty:** easy to medium (CSS blend plus about 20 lines of JS; medium if you add the lerp and hover states)

## 2. Overshoot pill fill with slight scale

- **Category:** hover (button)
- **What you see:**
  - `hover-02-before.png` to `hover-02-after.png` ("View all projects"): an outlined pill with white text becomes a solid white pill with black text. The pill grows about 2%. Measured in the crops: width about 261px to about 267px, centre unchanged.
  - The same pattern on "Visit blog" (`hover-03`), "Get in touch" (`hover-04`), the email link (`hover-05`) and the phone link (`hover-06`).
  - The footer "Contacts" pill (`hover-01`) goes black to grey, and the crops are too dark to read the change.
- **Trigger:** hover.
- **What moves:**
  - The fill: a child `span` covers the pill and changes `transform` and `border-radius` (6 instances).
  - The anchor: `transform` from `none` to `scale` of about 1.0227, with an overshoot curve.
  - The label: colour from white to black.
- **Timing:**
  - Anchor (from `hovers[2].after.transition`): `transform 0.6s cubic-bezier(0.34, 5.56, 0.64, 1)`.
  - Fill (from `transitions`, 6 instances): `transform, border-radius 0.5s cubic-bezier(0.4, 0, 0, 1)`.
  - A separate `div.fill` entry: `transform 0.3s ease`, `visibility 0s`.
- **Technique:**
  - CSS only.
  - The fill is an absolutely positioned pseudo-element or `span`. Its transform sweeps in, with `border-radius` changing so the fill stays a pill.
  - The anchor gets `transform: scale(1.02)` on hover. The overshoot comes from the `cubic-bezier` with y1 at 5.56.
  - Estimated: the fill's `transform-origin` moves to the edge the pointer enters, but the capture does not confirm that.
- **Settings worth exposing:** fill duration and easing, overshoot strength (the curve's y1 value), hover scale amount, fill origin (left, centre or right), border radius, label colour swap.
- **Vibe tags:** premium, minimal, bold
- **Voice phrases:** "pill button fill", "hover fill button", "button that fills white", "springy button"
- **Build difficulty:** easy (CSS)

## 3. Expanding accordion rows with per-row art

- **Category:** layout (hover or scroll-driven reveal)
- **What you see:**
  - `scroll-02.png`: row 01, "Digital Product Design", is expanded. It is a dark grey panel with body text, an "Explore" button and vertical stripe art on the right. Rows 02 and 03 are collapsed to light grey pills showing only their titles and numbers.
  - `scroll-03.png`: rows 02 ("Web Design & Development", dark panel with stacked triangle art) and 03 ("UX Research & UI Design", dark panel with concentric-circle art) are expanded. Row 01 has collapsed.
  - The expanded row changes between `scroll-02` and `scroll-03`, so the trigger is either scroll position or hover. The capture does not say which.
- **Trigger:** unclear from the capture (estimated: scroll-into-view or hover).
- **What moves:**
  - The active row's height grows and the others collapse.
  - Its body text and "Explore" button fade in.
  - Its art fades in and the panel's background changes from light grey to dark.
  - The arrow icon moves.
- **Timing:**
  - `div.item__content`: `all 0.6s ease`.
  - `div.item__img`: `opacity 0.6s ease` (5 instances).
  - `span.item__arr`: `transform 0.5s ease` (8 instances).
  - `span.icon`: `opacity 0.2s ease, transform 0.4s ease` (8 instances).
- **Technique:**
  - Flex-grow on the active row, or a `grid-template-rows` transition from `0fr` to `1fr` for the body.
  - Art as absolutely positioned SVG or CSS gradients, each with its own opacity transition.
  - If scroll-driven, an IntersectionObserver or a scroll-progress value sets the active row.
- **Settings worth exposing:** expand duration and easing, active trigger (hover, scroll, or click), collapsed row height, art per row, panel colours, arrow rotation.
- **Vibe tags:** minimal, premium, calm
- **Voice phrases:** "expanding accordion", "accordion with art", "hover expand rows", "services list that opens"
- **Build difficulty:** easy (CSS) for hover-driven; medium for scroll-driven

---

## Not picked, and why

- **Headline line reveal** (`span` transform 0.8s `cubic-bezier(0.16, 1, 0.3, 1)`, 20 instances; intro frames `intro-1000ms.png` and `scroll-01-300ms.png`). A standard mask-and-rise line reveal. Close to what we already have.
- **Egg-crack and sphere sections** (`scroll-01-700ms.png`, `scroll-01-300ms.png`). These are embedded video (12 `video` elements), not an effect we can reuse.
- **Halo border light** (`NHIqOW_halo-horizontal`, `NHIqOW_halo-vertical`: translate 100% sweep). This sounds like the orbiting border light we already have. Not checked further.
- **Hamburger menu morph** (`cb-btn_menu-open-top`, `cb-btn_menu-open-bottom`: clip-path and rotate). Keyframes exist, but no frame shows it. Not inspected visually.
- **Intro cover fade** (`intro-0ms.png` is a blank white sheet, fading into the page by 1000ms). A plain fade.
