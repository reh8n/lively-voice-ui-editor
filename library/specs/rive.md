# Motion spec: rive.app (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/rive/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- `libraries`: Framer Motion detected (`framerMotion: true`), plus Three.js and WebGL (32 contexts) and video (8). The WebGL and video are for product imagery, not for the effects below.
- `animations` has 51 entries. Many are the orbiting border light (`rive-prism-spin`), an editor playhead loop (`rive-ew-play`), a cursor blink (`asr-*`) and nav transitions. The orbiting border light is already in our library and is skipped.
- Intro frames (`intro-*ms.png`) are pixel-identical (same byte size) and show only the nav bar on black. The hero content appears in `scroll-00.png`. So the load-in reveal in component 1 is **data-backed but visually unverified**. Re-capture with a frame sampled between 400 ms and 1700 ms after navigation to confirm.
- The 320 ms text flicker (component 2) maps to `div` targets with no class names. The mapping to chat text is inferred from `scroll-02.png` and `scroll-03.png`.
- `hovers`: the nav chevron flip, the newsletter card border, and the copy button are plain colour or transform changes. Nothing distinctive.

---

## Component 1: Flicker wipe-on reveal

**Name:** Flicker wipe-on reveal
**Category:** load-in

**What you see (expected, not verified in intro frames):**
- Each hero block appears as a left-to-right clip wipe, and during the wipe its opacity flickers once: fully visible, dips to about 35%, then comes back to full. The effect reads like a display powering on.
- Some blocks (for example `div.rive-prism` and `div.framer-qynovy`) use the flicker, and others only use the wipe.
- Frames to check once re-captured: `intro-400ms.png` to `intro-1500ms.png` (currently blank).

**Trigger:** Page load (inferred from delays starting at 400 ms; the hero is visible by `scroll-00.png`).

**What moves:**
- `clip-path`: `inset(-40px calc(100% + 40px) -40px -40px)` to `inset(-40px)`. The right edge of the clip moves from the left edge to the full width, so content is revealed from left to right.
- `opacity` (flicker, 300 ms): 0 → 1 at 25% → 0.35 at 45% → 1 at 70% → 1 at 100%.
- Some blocks use a top-down wipe (`inset(-40px -40px calc(100% + 40px))`) with opacity 0.4 → 1 at 700 ms.
- A few blocks snap in (opacity 0 → 1 over 90 ms).

**Timing (exact from `animations`):**
- Clip wipes: durations 400 ms, 500 ms, 600 ms, 700 ms. Easing `cubic-bezier(0.7, 0, 0.2, 1)` for most; one at 400 ms uses `cubic-bezier(0.16, 1, 0.3, 1)`.
- Delays (ms): 400, 550, 600, 650, 770, 890, 1060, 1130, 1370, 1490. Wipes and flickers share a delay on the same element.
- Flicker: 300 ms, `linear`, on opacity.
- Snap-ins: 90 ms, `linear`, at delays 1010, 1250, 1300.

**Technique:**
- CSS `clip-path` keyframes plus a second `opacity` keyframe track on the same element. Use `animation-delay` to stagger.
- Keep the wipe easing asymmetric (slow start, fast middle, soft end) and make the flicker linear, so the two read as one event.
- Use `will-change: clip-path, opacity` only on the animating blocks.

**Settings worth exposing:**
- Wipe direction (left-to-right, top-down)
- Wipe duration and easing
- Flicker on or off, and flicker depth (default dip to 0.35)
- Stagger step (default about 90 ms between blocks)
- Total duration cap, and a reduced-motion fallback (plain fade)

**Vibe tags:** techy, bold, retro

**Voice phrases:**
- "make the hero wipe in left to right with a flicker"
- "power-on reveal for the page"
- "neon flicker load-in"
- "clip reveal with a flicker on load"

**Build difficulty:** easy (CSS keyframes and animation-delay only).

---

## Component 2: Staggered flicker text reveal

**Name:** Staggered flicker text reveal
**Category:** text

**What you see:**
- `scroll-02.png` and `scroll-03.png`: the chat bubble "Install the Rive CLI from rive.app/cli..." and "Installing the Rive CLI and setting up a project." appear with uneven brightness. The first few glyphs are bright, later glyphs in the same word are dim, and some glyphs flicker between the two. Zoomed crops of `scroll-02.png` show the left part of each line dimmer than the right.
- Read it as a stuttering, per-letter or per-word materialise. It is not a blur or a slide.

**Trigger:** Scroll into view of the chat panel (inferred from the "Watch it build" step in the scroll-linked step list).

**What moves:**
- 16 `div` elements (no class names captured) each run one keyframe track on `opacity`.
- Keyframes (linear): 0 → 1 at 20% → 0.15 at 35% → 0.9 at 55% → 0.4 at 70% → 1 at 100%.
- Each element starts 20 ms after the previous one. Total stagger across the 16 elements is 300 ms, plus the 320 ms track.

**Timing (exact from `animations`):**
- Duration: 320 ms per element.
- Delay: 1420 ms to 1720 ms, step 20 ms (16 elements).
- Easing: `linear`, one keyframe at a time (no easing curve).
- Iterations: 1.
- Note: the delays are recorded as absolute values. Whether they replay on each scroll-in is unverified; the chat frames are far down the page, so the captured delays may not be load-time.

**Technique:**
- Split the line into words (or glyph spans) in JS.
- Apply one `@keyframes` with the five opacity stops above. Set `animation-delay` per span as `index * 20ms`.
- Trigger the animation with an IntersectionObserver that adds a class once.

**Settings worth exposing:**
- Split unit (character, word, or line)
- Stagger step (default 20 ms)
- Flicker depth and stop positions
- Duration per unit (default 320 ms)
- Replay on re-entry, or play once

**Vibe tags:** techy, retro, playful

**Voice phrases:**
- "make the chat text flicker in word by word"
- "glitchy per-letter text reveal"
- "typewriter-ish flicker for the output"
- "stutter-in text with a stagger"

**Build difficulty:** easy (CSS keyframes plus a small JS split for the stagger).

---

## Skipped (not distinctive enough or already covered)

- Orbiting conic border light around the install prompt and the step cards (`rive-prism-spin`, `--rive-prism-a` at 6 s linear). Same as our orbiting border light. Frames: `scroll-00.png`, `scroll-02.png`.
- Editor timeline playhead loop (`rive-ew-play`, translateX 0 to 220 px over 3.2 s, infinite). Generic loop. Frame: `scroll-08.png`.
- Scroll-linked step list (sticky left column with the active step highlighted, synced to the right column). Same pattern as the focus-dimmed scroll-spy in `arc.md`. Frames: `scroll-02.png` to `scroll-05.png`.
- Nav chevron flip, newsletter card border change, copy button colour change (hovers 02, 04, 05). Plain state changes.
- Blinking cursor (`asr-blink`, steps(1), 1.06 s). Standard.
