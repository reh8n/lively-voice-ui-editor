# Motion spec: resend.com (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/resend/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- `animations` lists only 7 running entries: the rainbow border rotation (already covered by orbiting border light), a disco-style rotating glow, the marquee `scroll-x` track (covered by edge-fade marquee), and one dot pulse. The 3D hero is not a CSS animation at all.
- `keyframes` holds 60 entries, but many are not attached to any captured element. This includes the `forge-enter-*` set (grid mask, wipe, grow, flicker), `bars-bounce`, `dots-float-*`, `success-*` and `globe-spin`. Their trigger, duration and target are unknown. They are marked "estimated" below.
- `libraries`: `three: true`, `webgl: 1`, no GSAP, Lenis, Framer or Lottie. The hero object is WebGL, so its motion is JS-driven.
- Scroll frames are sampled every 0.7 viewport. No `animation-timeline` or scroll-linked data was recorded.
- `transitions` (141 entries) are mostly 0.15 to 0.2 s colour changes on nav and buttons. Skipped as plain.

Skipped because they match existing effects or are plain: rainbow border orbit, `scroll-x` marquee with edge mask (`scroll-fade-x`), `shine` and `ai-shimmer-text` gradient text, the header hairline `scroll-shadow-line`, the 0.2 s "Get started" invert-and-glow hover (`hover-08`, `hover-09`), and the large clipped wordmark in the footer.

---

## Component 1: Tumbling 3D block hero (load-in into continuous rotation)

**Name:** Tumbling 3D block hero
**Category:** background / load-in (WebGL)

**What you see:** A dark, faceted block cluster sits to the right of the hero headline. It is absent at the first frame, then present and already rotating by 400 ms. It keeps tumbling in every later intro frame, at a different orientation each time.
- `intro-0ms.png`: no object, only the headline and the soft radial light.
- `intro-400ms.png`: block cluster appears, slightly smaller and offset to the right.
- `intro-1000ms.png` and `intro-2000ms.png`: block at a different angle and position, shading changes as it turns.
- `intro-3500ms.png`: same object tilted further, with more of the underside visible. The motion reads as a slow, continuous turn in more than one axis.
- Scroll frames `scroll-00.png` to `scroll-02.png`: the object scrolls out with the hero.

**Trigger:** Page load. Rotation runs continuously; the object is not reactive to pointer input in the capture (not verified).

**What moves:**
- The whole block mesh: rotation (continuous), and on entry a scale and opacity change.
- Entry keyframe pattern (CSS keyframes present in the capture, `webgl-scale-in-fade`): `opacity 0 -> 1`, `scale(0.7) -> scale(1)`. This is a fallback pattern for the canvas container. The 3D motion itself is not CSS.
- Rotation: the capture contains `globe-spin` (`rotateY 0deg -> 360deg`, linear, with opacity flicker at 21 to 29 percent and 71 to 79 percent, opacity 0 at 25 and 75 percent). The block seen in frames tilts on more than one axis, so `globe-spin` is probably a different object and the block is driven by JS. Treat the exact rotation axes as unverified.

**Timing:**
- Entry: about 0 to 400 ms (estimated from frames; the object is absent at 0 ms and present at 400 ms).
- Entry easing: not captured; assume `cubic-bezier(0.22, 1, 0.36, 1)` as a starting point (estimated).
- Rotation period: not captured. `globe-spin` suggests 360 degrees per cycle; the frames show roughly 2 to 3 s between visibly different poses (estimated).
- Iterations: infinite (estimated).

**Technique:** Three.js (or similar WebGL) scene in a transparent canvas. A block mesh with a lit material and a grainy texture. Rotation is updated per frame from a clock. Entry is a scale/opacity tween on the canvas wrapper, which can be a CSS keyframe (`webgl-scale-in-fade`), so the expensive part is only the render loop.

**Settings worth exposing:**
- Rotation speed (degrees per second) and axes (single-axis or tumble)
- Entry delay and entry scale (default 0.7)
- Block count and grid spacing (the object is a stack of cubes with gaps)
- Light direction and surface roughness
- Whether it follows pointer position (not in the capture; would be new behaviour)
- Pause when off-screen

**Vibe tags:** premium, techy, bold, minimal

**Voice phrases:**
- "add a slow-turning 3D cube behind the hero"
- "make the hero object tumble in on load"
- "rotating 3D block cluster, dark and matte"
- "3D object that scales in and keeps spinning"

**Build difficulty:** hard (canvas/WebGL). The entry tween alone is easy (CSS).

---

## Component 2: Grid power-on reveal (mask grow, wipe, flicker)

**Name:** Grid power-on reveal
**Category:** load-in / background

**What you see:** A panel or background appears in stages, like a display powering up. A grid pattern grows out from the centre through a mask. A bright edge wipes across. The panel then flickers a few times before settling. This is a sequence, not a single fade.
- No frame in the capture shows this element at a useful moment. The keyframes are present, but no captured element carries these classes. Frame evidence: none. Treat as data-backed (keyframes) and visually unverified.

**Trigger:** Expected on entry into view or on page load (not verified). Keyframes are one-shot (no `infinite` seen).

**What moves:** The layer's mask, clip and opacity, in four keyframe tracks:
- `forge-enter-grid`: `mask-size 0px -> 2200px` (square). This reveals a tiled grid mask from nothing to full size.
- `forge-enter-wipe`: `clip-path inset(-8px 100% -8px -8px) -> inset(-8px)`. A left-to-right wipe with 8 px overscan.
- `forge-enter-grow`: `transform scaleY(0) -> none`. Used for a vertical grow on a bar or line.
- `forge-enter-flicker`: `opacity` steps 0, 1 (20 percent), 0.2 (35 percent), 1 (50 percent), 0.5 (60 percent), 1 (70 to 100 percent). This is the "power-on" stutter. `forge-enter-fade` is the plain 0 to 1 fallback.

**Timing:**
- Duration: not captured for any `forge-enter-*` keyframe. Estimated 600 to 900 ms total, with the flicker about 40 percent of that.
- Easing: not captured; estimated `linear` for the mask and wipe, and `step-end` feel for the flicker (the flicker stops are hard, so use stops rather than easing).
- Delay: stagger between layers not captured (estimated 60 to 120 ms).

**Technique:** Pure CSS. A `mask-image` with a grid pattern whose `mask-size` animates from 0 to a large value, combined with `clip-path: inset()` for the wipe and a stepped opacity animation. Layer the three so each owns one property (mask, clip, opacity), which avoids fighting over one `transform`.

**Settings worth exposing:**
- Total duration and per-stage stagger
- Grid cell size (the mask tile) and the final mask size
- Wipe direction (left to right, top to bottom) and overscan
- Flicker on or off, and flicker intensity (the stops list)
- Trigger: page load, or once in view

**Vibe tags:** techy, retro, bold

**Voice phrases:**
- "make the panel power on with a grid reveal"
- "add a flicker-in effect like an old monitor"
- "grid mask that grows from the centre"
- "CRT style flicker on load"

**Build difficulty:** easy (CSS). Needs `mask-image` and `clip-path` support; use `-webkit-mask` as well for older Safari.

---

## Not carried forward

- Bars squash (`bars-bounce`, `scaleX` 0.84 to 1.5 with a 1 to 2 px translate). Plausible micro-interaction; no element found in the capture, so no timing. Could be added later as a small "tick" effect.
- Success check (`success-check` clip-path reveal, `success-ping` 1 to 1.9 scale, `success-badge-nudge` 1.06 bump). Good confirmation pattern; not located in frames, so skipped for now.
- Dot drift (`dots-float-01/02`, translate out and back with opacity 0 to 1 to 0). Not located in frames.
