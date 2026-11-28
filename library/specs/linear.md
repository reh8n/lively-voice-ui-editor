# Motion spec: linear.app (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/linear/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- `animations` lists 80 entries. 75 are the dot-matrix grid (see component 1). The other 5 are small loops (cursor blink, badge sweep, a looping sprite, a marquee-like track).
- The grid entries record only the first 6 keyframes (offsets 0 to 5/14), so they cover about 1 s of the 2.8 s cycle. The full cycle is inferred.
- No iteration counts are recorded. Loops are assumed to be infinite.
- No blur keyframes were captured. The intro blur is visible in frames but its technique is inferred.
- Scroll frames are sampled every 0.7 viewport. No scroll-timeline or view-timeline data was found (`grep` for `animation-timeline`, `view-timeline`, `scroll-timeline` returned nothing), so any scroll-linked effect is JS-driven and unverified.
- Libraries detected: none (no GSAP, Lenis, Three, Framer, Lottie). Everything below is plain CSS plus per-element style updates.

---

## Component 1: Stepped dot-matrix wave

**Name:** Stepped dot-matrix wave
**Category:** background (ambient loop)

**What you see:** A small square matrix of dots (5 x 5 in the capture, 25 cells) where individual dots switch between a dim state and a bright state in hard steps. There is no fade. Dots light in diagonal or row-like bands, so the matrix reads as a "pixel" wave. Three phase families run side by side (labelled `upDown`, `pong`, `agent` in the capture).
- Frame evidence: not visible in the sampled frames. The grid is not clearly in view in any `scroll-NN.png`, so placement on the page is unconfirmed. Treat this component as data-backed, visually unverified.

**Trigger:** Always on, starts at page load. No hover or scroll dependency.

**What moves:**
- 75 `<circle>` elements (25 cells x 3 families), addressed by class such as `grid-dot-R-C-<family>`.
- Property: `opacity`, between `0.3` (dim) and `1` (bright).
- Each dot has its own keyframe track, which sets its phase. The phase is baked into the keyframes; there are no per-element delays. Example from the capture: a dot in family `agent` at column 0 is bright from step 0, while the dot at column 3 is still dim at step 5. This gives a left-to-right sweep. `pong` is a back-and-forth pass. `upDown` is a vertical-style pulse.

**Timing:**
- Duration: 2800 ms per cycle (exact, from `duration`).
- Easing: `linear` for the animation, `steps(1)` per keyframe (exact).
- Step size: the keyframe offsets are multiples of 1/14, so each step is 200 ms (estimated: 2800 / 14).
- Delay: 0 for all dots (exact). Stagger is encoded in the keyframes.
- Iterations: not recorded; assumed infinite (estimated).

**Technique:** Per-element CSS `@keyframes` (names like `grid-dot-0-0-upDown`) with `steps(1)` on `opacity`. No JS per frame. Each dot's keyframes differ only in which steps are bright. The grid is 25 cells in each of the 3 families; the capture recorded the families as separate animation names.

**Settings worth exposing:**
- Grid size (rows, columns)
- Cycle duration (default 2.8 s)
- Step count (default 14, so 200 ms per step)
- Dim opacity (default 0.3) and bright opacity (default 1)
- Wave direction: left-to-right, diagonal, or back-and-forth
- Dot colour and dot radius
- Whether the wave is ambient only or reacts to pointer position (not in the capture; would be a new behaviour)

**Vibe tags:** techy, retro, precise, playful, minimal

**Voice phrases:**
- "add a pixel dot grid behind the hero"
- "make a stepped dot wave in the background"
- "add a dotted loading pattern"
- "animated dot matrix, left to right"

---

## Component 2: Shimmer sweep text

**Name:** Shimmer sweep text
**Category:** text (loading or status label)

**What you see:** A status label such as "Thinking..." has a narrow bright band that moves across the glyphs and then disappears.
- Frame evidence: `scroll-01-300ms.png` shows the highlight on the last few characters of "Thinking...". `scroll-01-700ms.png` shows the label at rest with no highlight. The same label is in `scroll-01.png` and at 700 ms.
- The sweep is short and reads as a loading state, not decoration.

**Trigger:** Shown while an agent or assistant status is "thinking". Not triggered by scroll or hover in the capture.

**What moves:**
- Element: the text node, with `background-clip: text` (inferred from the `background-position` animation and the visible effect; exact property not captured).
- Property: `background-position` on a gradient layer, from `150% 0px` to `-50% 0px` (exact).
- The gradient has a bright band in the middle and the base colour elsewhere.

**Timing:**
- Keyframes: `qM9FAa_shimmerSweep`, linear sweep over the full 0% to 100% range (exact keyframe values).
- Duration: not recorded (no running animation was captured in this state). Estimated 1.5 to 2.5 s per sweep, infinite loop (estimated).
- Easing: linear (estimated; keyframes do not set one).

**Technique:** CSS `@keyframes` on `background-position` of a gradient, clipped to text. No JS.

**Settings worth exposing:**
- Sweep speed (duration)
- Band width and softness (gradient stop positions)
- Base and highlight colours
- Direction (left-to-right or right-to-left)
- Pause between sweeps (add a second keyframe hold)

**Vibe tags:** subtle, premium, ai, loading, minimal

**Voice phrases:**
- "add a shimmer to the thinking text"
- "make the status label shimmer while it loads"
- "add a moving highlight to this loading text"

---

## Component 3: Blur-to-sharp hero load-in

**Name:** Blur-to-sharp hero load-in
**Category:** load-in

**What you see:** On first load the page is empty for about 2 s. The hero headline then appears from blurred to sharp, with the subtitle following. A large framed preview panel below fades in from the dark background. Nav text appears from the start.
- Frame evidence: `intro-0ms.png`, `intro-400ms.png`, `intro-1000ms.png`, `intro-2000ms.png` are empty (nav only). `intro-3500ms.png` shows the headline and subtitle blurred and partly transparent, and the preview panel's top edge faintly visible. By `scroll-00.png` the headline is sharp.
- Net effect: opacity and blur resolve together, with a short delay before the first glyphs appear.

**Trigger:** Page load, once. No scroll or hover dependency.

**What moves:**
- Headline and subtitle: `opacity` 0 to 1, and a blur that resolves to 0 (blur is inferred from frames; the capture recorded no blur keyframe).
- Preview panel: `opacity` 0 to 1, plus a mask-based reveal.
- Mask reveal: captured keyframe `Sz_9La_load` runs `opacity: 1` and `mask: var(--mask-end)` at 100%. The `mask` property is driven by a CSS variable, so the start value is set elsewhere. This is the only mask-based load animation in the capture.

**Timing:**
- Start delay: about 2 s after navigation (estimated from frames; the first blurred frame is at 3.5 s, the first empty-but-nav frame at 0 s).
- Duration: not recorded. Estimated 1.2 to 1.8 s to full sharpness (estimated).
- Easing: not recorded. Estimated `cubic-bezier(0.25, 0.46, 0.45, 0.94)` (the site's common easing in transitions; estimated).

**Technique:** CSS `@keyframes` for the reveal, which uses `opacity` and `mask` with a CSS variable. The blur is most likely `filter: blur()` set via a class or a JS timer; not confirmed from data. No animation library is present.

**Settings worth exposing:**
- Start delay (default 2 s)
- Blur start radius (default 8 px to 12 px, estimated)
- Duration
- Stagger between headline, subtitle and panel (default 120 ms, estimated)
- Whether to use a mask edge or plain opacity

**Vibe tags:** premium, cinematic, calm, minimal

**Voice phrases:**
- "add a blur-to-sharp intro to the hero"
- "fade the headline in from blur on load"
- "make the page load in slowly with a blur reveal"

---

## Summary

1. **Stepped dot-matrix wave** (background): 5x5 dot matrix, opacity steps every 200 ms in a 2.8 s loop, data-backed, placement unconfirmed.
2. **Shimmer sweep text** (text): moving highlight band across status text, `background-position` keyframes, timing estimated.
3. **Blur-to-sharp hero load-in** (load-in): headline and panel resolve from blur and transparency after a ~2 s delay, technique partly inferred.
