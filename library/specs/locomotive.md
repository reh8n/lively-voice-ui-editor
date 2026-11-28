# Motion spec: locomotive.ca (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/locomotive/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- `animations` has only 2 entries, both the same CSS loop (`featuredProjectsAllFlash`, 2000 ms, linear, infinite). The site is mostly static CSS transitions and one loop.
- `hovers` is empty. No hover pairs were captured, so no hover effect is specified here.
- `keyframes` lists 10 `@keyframes` rules. Only `featuredProjectsAllFlash` and the preloader's `preloaderAppear` appear to be in use. `shake`, `fall`, `lisaCursor`, `lisaLoader`, `lisaDisclaimer*` have no running instances in `animations`, so they are not specified.
- `libraries`: Lenis and Three are detected. GSAP, ScrollTrigger, Framer and Lottie are not. Lenis is the smooth-scroll layer, not a visual effect, so it is noted at the end rather than specced.
- Intro frames `intro-0ms` to `intro-3500ms` are identical: a static centred logo on black. No load-in motion is visible in them.
- The text-decode effect (component 1) is seen in one frame only. Its trigger, duration and per-character timing are estimated.

---

## Component 1: Glyph-scramble text decode

**Name:** Glyph-scramble text decode
**Category:** text

**What you see:** In `scroll-00.png`, a centred single line on black shows random symbol glyphs mixed with a few real letters, instead of readable text. The line sits where the centred logo sits in the intro frames (same vertical position, about y=466 px at 1440 px width). This reads as a line caught mid-decode: random characters resolving into real characters over time.
- Frame evidence: `scroll-00.png` (mid-scramble). The intro frames (`intro-0ms.png` to `intro-3500ms.png`) show the finished logo only, so the frame sequence for the decode is not captured.

**Trigger:** Page load or first scroll, inferred from where the frame sits in the capture order (scroll-00 is the first frame after load). Not confirmed.

**What moves:**
- Text content of one centred line, characters swapping from random glyphs to target characters.
- Property: text content (not opacity or transform). No CSS `@keyframes` or `transition` exists for this in `capture.json`, so the swap is done by JS.

**Timing:**
- Total decode duration: estimated 600 to 1000 ms.
- Per-character resolve: estimated left-to-right, about 40 to 80 ms per character.
- Preloader fade-out (related, exact): `#preloader` opacity transition `0.9s`, `cubic-bezier(0.215, 0.61, 0.355, 1)`.

**Technique:** Small JS. A `requestAnimationFrame` or `setInterval` loop replaces each character with a random glyph from a symbol set. Characters lock in one by one, so the leftmost resolve first. The capture has no JS source, so this is inferred from the frame, not read from code.

**Settings worth exposing:**
- Decode duration
- Per-character stagger (ms)
- Symbol set (ASCII punctuation, box-drawing, or the page's own font glyphs)
- Scramble speed (how often a random glyph changes)
- Direction (left-to-right, right-to-left, or random)
- Whether it runs on load or when the element enters the viewport

**Vibe tags:** techy, premium, retro, bold

**Voice phrases:**
- "scramble the hero text on load"
- "make the title decode like a terminal"
- "text that resolves from random characters"
- "glitch-decode the heading"

**Build difficulty:** medium (small JS, no library needed)

---

## Component 2: Stepped glyph flicker

**Name:** Stepped glyph flicker
**Category:** micro / icon (ambient loop)

**What you see:** A small decorative icon that flanks an item title in the "featured work" list. It is not always visible: it steps through blank and symbol states. Across frames the flank changes shape, which is consistent with a stepped content swap:
- `scroll-03.png`: a triangle-shaped symbol beside the "All Work" link (visible state).
- `scroll-04.png`: an asterisk-like symbol beside the same link (a different symbol state).
- Frame evidence: `scroll-03.png` and `scroll-04.png`. The capture only confirms the loop, not which frames fall in which step.

**Trigger:** Always on, starts at page load. No hover or scroll dependency.

**What moves:**
- The `content` of a pseudo-element or text node on `div.c-featured-links_title`.
- Property: `content` (discrete, not interpolated). Opacity and transform are not animated.

**Timing (exact from `capture.json`):**
- Duration: 2000 ms (`duration: 2000`).
- Delay: 0 ms.
- Iterations: infinite.
- Easing: `linear` at the animation level. The state changes are hard cuts because `content` is discrete.
- Keyframe steps (of 100%, each 1 unit = 20 ms):
  - 0% to 25%: blank (0 to 500 ms)
  - 26% to 50%: symbol A (520 to 1000 ms)
  - 51% to 75%: blank (1020 to 1500 ms)
  - 76% to 100%: symbol B (1520 to 2000 ms)
- So the icon is on for 1 s of each 2 s cycle, and it flips between two symbols.

**Technique:** Pure CSS `@keyframes` on the `content` property, with hard stops (adjacent keyframes at 25/26, 50/51, 75/76). No JS. The stops produce the stepped look without any `steps()` function.

**Settings worth exposing:**
- Cycle duration (default 2 s)
- Number of states (two symbols plus blank in the capture)
- On/off ratio (the capture uses 50% on, 50% off)
- Symbol set (use your own icon glyphs or SVG)
- Whether to pause on hover or only run when in view

**Vibe tags:** minimal, techy, retro, playful

**Voice phrases:**
- "add a blinking icon next to the link"
- "make the arrow flicker between two symbols"
- "stepped icon blink, two-second loop"
- "a little on-off glyph beside the title"

**Build difficulty:** easy (CSS only)

---

## Not specced (noted only)

- **Featured-list image width reveal:** `div.c-image.c-featured-links_visual.-cover` has a `width` transition, `0.2s`, `cubic-bezier(0.23, 1, 0.32, 1)`. No hover or scroll frame shows it. The trigger is unconfirmed (likely hover on a list row), so it is not specced.
- **Lenis smooth scroll:** the `libraries` field shows Lenis. This is inertial scroll for the whole page, not a per-element effect. `scroll-01-300ms.png` and `scroll-01-700ms.png` are captured mid-scroll, showing the page still moving after the step, but no frame isolates the scroll-easing curve. If wanted, it can be a separate spec.
- **Preloader fade:** `#preloader` opacity transition, 0.9 s. This is a plain fade, skipped by the brief.
- **Scale-and-fade pop (`preloaderAppear`, `fall`):** `preloaderAppear` (opacity 0 to 1, scale 0.9 to 1) is defined but has no captured instance. Plain pop, skipped.
