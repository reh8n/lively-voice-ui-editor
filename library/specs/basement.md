# Motion spec: basement.studio (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/basement/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- `animations` has 38 entries, but only 2 unique names: `diagonalPatternAnimation` (37 instances, same target class) and `pulse` (1 instance, a status dot). Everything else is a transition or a hover state.
- `keyframes` lists 13 `@keyframes` rules. Several are defined but have no running instance in `animations`: `machine-reveal`, `machine-flicker`, `actionable-blink`, `marquee-translate`, `accordion-*`, `fade-in*`, `subtle-pulse`. They are not specced.
- `hovers` has one entry (the MACHINE label in the HUMAN / MACHINE pill). The before and after crops show a colour change only.
- `intro-0ms` to `intro-3500ms` are identical: black with the nav only. The hero scene is not visible at load.
- The stipple/dither rendering (component 2) is seen in frames only. Its mechanism is inferred, and whether it animates on its own is unverified.
- Libraries detected: Three (WebGL, 3 contexts). GSAP, Lenis and Framer are not detected.

---

## Component 1: Diagonal hatch drift

**Name:** Diagonal hatch drift
**Category:** background (ambient loop)

**What you see:** A fine diagonal line texture sits behind a content block. It reads as hatching on the block, not a solid colour. In `scroll-08.png` the Contact block ("Let's make an impact together" and the email line) has the hatching visible behind the text, at low contrast. The texture is in the same place in every capture where it is visible, but the motion itself is only confirmed by the keyframes, not by two frames of the same spot.
- Frame evidence: `scroll-08.png` (hatch visible behind the Contact block). Not visible in the other frames, so no multi-frame proof of the drift.

**Trigger:** Always on, starts at page load. The overlay has `opacity` transitions (0.3 s), which suggest it fades in when its section is shown. The fade trigger is unconfirmed.

**What moves:**
- The `transform` of an absolute-positioned hatch layer (`div.with-diagonal-lines.pointer-events-none.!absolute`).
- From `translate(-64px)` to `translate(0px, 0px)` (horizontal slide, one 64 px step of the diagonal pattern per cycle).
- Opacity transitions on the same layer: `0.3s`, `cubic-bezier(0.4, 0, 0.2, 1)`.

**Timing (exact from `capture.json`):**
- Duration: 6000 ms.
- Delay: 0 ms.
- Easing: `linear`.
- Iterations: infinite.
- Speed: 64 px per 6 s, about 10.7 px/s. (Estimate: the pattern period is 64 px, so the loop is seamless.)
- Opacity transition: 0.3 s, `cubic-bezier(0.4, 0, 0.2, 1)` (exact).

**Technique:** Pure CSS. A `repeating-linear-gradient` (or a background-image) at 45 degrees is moved by a `translate` keyframe. The loop is seamless because the translate equals the pattern period (64 px). The layer is `pointer-events: none` so it never blocks clicks. No JS.

**Settings worth exposing:**
- Loop duration (default 6 s)
- Pattern period (default 64 px) and line weight
- Angle (default 45 degrees)
- Direction (left-to-right or right-to-left)
- Opacity (the capture is low contrast)
- Whether it always runs or only when the block is in view

**Vibe tags:** techy, minimal, calm, premium

**Voice phrases:**
- "add a moving diagonal hatch behind the card"
- "slow striped background drift"
- "animated diagonal lines behind the text"
- "subtle hatch texture that slides"

**Build difficulty:** easy (CSS only)

---

## Component 2: Stippled dither render on imagery

**Name:** Stippled dither render
**Category:** image (WebGL / canvas)

**What you see:** Some of the featured project tiles and the hero show the 3D or photographic content as a stippled, dotted render, not a smooth image. Examples:
- `scroll-03.png` and `scroll-04.png`: the "Vercel Ship" tile shows a white stippled shape that fades into black, with a trailing dotted tail. The dots are fine and evenly spaced, like a halftone or ordered dither.
- `scroll-01-300ms.png`: along the bottom edge of the hero, a band of fine dots sits where the 3D scene meets the black section below.
- `scroll-06.png`: the "Shop" tile has a fine dot texture laid over the pink sunburst. This looks like a dot-screen overlay on flat colour.
- Frame evidence: the four frames above. No frame sequence shows the stipple moving on its own, so animation is unconfirmed.

**Trigger:** Scroll position (the tile is in the viewport). Not confirmed: the stipple may be static artwork. Treat as inferred.

**What moves:**
- Per-pixel brightness or dot size, from a shader or a point-cloud. Not a CSS property.
- Possibly the 3D object's rotation or position (inferred from the 3D context count and the Three library). Unverified.

**Timing:**
- Not measurable from the capture. Marked estimated: the dot pattern is static per frame. If it animates, the period is unknown.

**Technique:** Inferred: Three.js canvas (the capture lists 3 WebGL contexts) with an ordered-dither or halftone post-process, or a stippled point-cloud with per-point size set by luminance. The capture has no shader source, so the exact method is unconfirmed.

**Settings worth exposing:**
- Dot size and spacing (the dither cell)
- Dither pattern (ordered, Bayer, halftone, random)
- Ink colour and paper colour (the frames use white on black and red on pink)
- Threshold (how much of the image shows as ink)
- Whether the dither animates with scroll, pointer or time
- Whether it applies to images or to a 3D canvas

**Vibe tags:** techy, retro, bold, premium

**Voice phrases:**
- "dither the image into dots"
- "halftone the photo and animate it on scroll"
- "stipple effect on the project cards"
- "make the hero look like a 1-bit print"

**Build difficulty:** hard (WebGL or canvas shader). A static halftone overlay in CSS is possible (medium) if the animation is not needed.

---

## Not specced (noted only)

- **HUMAN / MACHINE pill:** a fixed toggle at the bottom centre. The active state is orange text. The hover pair (`hover-00-before.png` and `hover-00-after.png`) shows only a colour change on "MACHINE" (0.15 s). The knob has a `translate-x-6` transition (0.2 s). The keyframes `machine-reveal` (translateY 0 to 100%) and `machine-flicker` (opacity 0 to 0.55 to 1) are defined, and the mode switch may use them. No captured instance runs them, so they are not specced.
- **Actionable blink:** `actionable-blink` (steps on a CSS custom property at 20/40/60/80%) is defined but has no captured instance. Likely hover-driven. Unverified.
- **Online status dot:** `pulse` (opacity 0.5 at 50%, 2 s, infinite). Plain pulse, skipped.
- **Logo wall and hairline grid:** static layout. No motion captured.
- **Full-screen menu:** the frame `scroll-09.png` shows a large stacked link list next to the big "BSMNT.26" wordmark. No open or close motion is captured.
