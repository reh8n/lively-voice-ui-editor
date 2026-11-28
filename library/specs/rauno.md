# Motion spec: rauno.me (intro + horizontal card rail)

Source capture: `/Users/rehan/Projects/Lively/library/captures/rauno/` (capture.json + frames).
Purpose: motion pattern and technique only. No code, copy, logos or imagery are reused.

## What the capture says about the site's motion stack

- No GSAP, ScrollTrigger, Lenis, Three, Lottie or Framer Motion detected. No WebGL or video.
- `hovers` is empty, so no hover states were captured. Hover-based effects cannot be described from this data.
- `animations` holds only six CSS animations: `index_fadeFrames` (opacity 0 to 1, 350ms, ease-in-out, 800ms delay) on the intro frame links. Nothing else in `animations` runs on scroll.
- Transitions cover only the scroll minimap (opacity 0.15s on tick lines, 0.2s on the tracker's background, border-color and opacity).
- The horizontal card motion is not in `animations`, so it is driven by JavaScript (scroll listener or equivalent). That is an inference from the missing CSS data.
- The `+` crosshair appears at the same screen point in every frame, including the scroll frames. It is the capture tool's pointer marker, not a site effect. Ignore it.

---

## 1. Scroll-to-horizontal card rail with minimap tracker

**Category:** scroll (navigation / progress indicator)

**What you see:** The page scrolls vertically, but the content moves sideways. Each step of vertical scroll pushes a horizontal row of full-height cards to the left, one after another. Cards have different widths and backgrounds (white, yellow, black-and-white type, a handwritten note). A thin minimap sits at the top centre: a row of short vertical tick lines with one small outlined rectangle that marks the current position. The rectangle slides right as the rail advances.
- Frames: `scroll-00.png` (first card at the left edge), `scroll-01-300ms.png` and `scroll-01-700ms.png` (cards shifted about 670px, nearly identical, so the motion settles within 300ms), `scroll-02.png`, `scroll-03.png`, `scroll-05.png` (Projects and Field Notes), `scroll-08.png` (last card row).
- Tracker position by frame, read from the pixel edge of the outlined rectangle: intro and `scroll-00` at x≈624, `scroll-01` at ≈644, `scroll-02` at ≈663, `scroll-03` at ≈683, `scroll-04` at ≈702, `scroll-05` at ≈721, `scroll-06` at ≈741, `scroll-07` at ≈760, `scroll-08` at ≈779. Each 0.7-viewport step moves the tracker about 19–20px, so the minimap covers roughly 185px for the whole rail.
- The tracker is a fixed-width outline. In the `scroll-01-*` frames the minimap ticks on its left look dimmer than those on its right. That is consistent with the tick opacity transition, but the exact rule is not confirmed.

**Trigger:** Vertical scroll (wheel or trackpad). The page height is 6108px at 1440×900, so the rail is driven by the vertical scroll range of its pinned section.

**What moves:**
- The card row: `transform: translateX(...)` from 0 to about -(total rail width minus viewport). Estimated mapping is roughly 1:1, about 670px horizontal per 630px of vertical scroll (from `scroll-00` vs `scroll-01-300ms`: first card right edge 1248 → 582, second card left edge 1285 → 615).
- The minimap tracker: `left` or `transform: translateX(...)` from the rail's progress, plus its background, border-color and opacity transitions.
- The tick lines: `opacity` swap with a 0.15s ease-in-out transition.

**Timing:**
- Tracker transitions: **0.2s ease-in-out** for background, border-color, opacity (capture.json `transitions`).
- Tick opacity: **0.15s ease-in-out** (capture.json `transitions`).
- Card row movement: the motion is complete within about 300ms of a scroll step (frames `scroll-01-300ms` and `scroll-01-700ms` match). The easing is **estimated**, probably a short lerp or a ~300ms ease-out, not captured.

**Technique:**
- A pinned or sticky section (vertical scroll height = number of cards × viewport width-equivalent) holds a horizontal flex row.
- A scroll listener reads progress (`scrollY` relative to the section) and sets `translateX` on the row. Lerping that value gives the slight lag seen in the 300ms frame.
- The minimap maps the same progress to a 0–1 position across the tick row. Tick lines are plain elements; the active tick region can be highlighted by proximity.
- Alternative: CSS scroll-driven animation (`animation-timeline: view()` or `scroll()`) on the row's `translateX`, which needs no JS listener. Not confirmed on this site.

**Settings worth exposing:**
- Horizontal-to-vertical ratio (how far the rail moves per wheel tick)
- Easing or lerp factor (smoothing; 0 = instant)
- Minimap on/off, tick count, tick spacing, tracker width
- Tracker colour and tick colour (use tokens)
- Snap to card on scroll stop (on or off)
- Reduced motion: switch to native horizontal scroll with no transform

**Vibe tags:** minimal, premium, calm, editorial

**Voice phrases:**
- "make the vertical scroll move the cards sideways"
- "add a horizontal scroll section with a minimap"
- "pin the section and scroll cards horizontally"
- "add a progress indicator that shows which card I'm on"

**Build difficulty:** medium (small JS: one scroll listener, one transform, one minimap position; CSS-only version possible with scroll-driven animations where supported)

---

## 2. Placeholder box expands into the first card (load-in)

**Category:** load-in (layout morph)

**What you see:** The page opens on a plain grey background. A small white rectangle with a `+` appears in the centre. It grows outward from that point into the full first card, and the card's content (large heading text and a yellow circle) appears as the card reaches its final size. The top minimap is drawn in the same frame.
- Frames: `intro-0ms.png` (empty grey page, minimap only), `intro-400ms.png` (small white box, about 96×58px, centred at 672–768 by 421–479), `intro-1000ms.png` (box about 254×152px at 593–847 by 374–526), `intro-2000ms.png` (box about 386×232px at 527–913 by 334–566), `intro-3500ms.png` (card at full size, 190–1248 by 132–768, with text and yellow circle).
- The card grows from the centre, so its left and right edges move outward at about the same speed. Its top edge moves up faster than its bottom edge, which fits a centre-anchored scale.

**Trigger:** Page load. Starts at about 400ms and finishes by 3500ms.

**What moves:**
- Box dimensions: from about 96×58 to 1058×636 (approximate final card size at 1440×900). Estimated: width and height animate, or `transform: scale` with a counter-scaled content layer.
- Card opacity: `index_fadeFrames` (opacity 0 to 1, 350ms, ease-in-out, 800ms delay) runs on the frame links from about 800ms to 1150ms. Those six captured animations are the only opacity changes at load.
- The `+` glyph is not an animation. It is the placeholder's content and is not visible in the final card.

**Timing:**
- Opacity fade: **350ms, ease-in-out, 800ms delay** (from capture.json `animations`, exact).
- Box growth: **estimated** 2.5–3.2s, with ease-out (the box covers about 2/3 of its final width by 2000ms, then slows). Not in capture.json, so treat as estimated.
- Total load sequence: about 3.5s from first frame to settled card (from frames).

**Technique:**
- The growth is not a CSS animation in capture.json. A likely setup is a JavaScript timeline (or Web Animations API) that animates width/height or `clip-path`, then fades in the content layer.
- The opacity fade is a CSS keyframe (`index_fadeFrames`) with `animation-delay: 800ms`.
- A `clip-path: inset(...)` reveal on the card is the cheapest way to get the same look without layout cost. This is a suggestion, not confirmed.

**Settings worth exposing:**
- Start size and anchor point (centre, edge)
- Duration of growth and easing curve
- Delay before the content fades in (default 800ms)
- Placeholder content (glyph or none)
- Skip on repeat visits (sessionStorage or cookie)
- Reduced motion: show the final card with no growth

**Vibe tags:** premium, editorial, minimal, bold

**Voice phrases:**
- "make the hero card grow out of a small box on load"
- "add a load-in where a placeholder expands into the card"
- "animate the first panel from a small rectangle to full size"

**Build difficulty:** medium (small JS for the size timeline; the opacity part is easy CSS)

---

## Skipped (already in the library or not distinctive)

- Plain fades on the intro frames and card fades: skip (opacity only).
- Minimap tick and tracker colour transitions: part of effect 1, not separate.
- Cursor pixel hand and the handwritten red note: content, not motion.
- Yellow and orange circle shapes: static content.
