# Motion spec: railway.com (scroll train marker, CTA sheen, train-door reveal)

Source capture: `/Users/rehan/Projects/Lively/library/captures/railway/` (capture.json + frames).
Purpose: motion pattern and technique only. No code, copy, logos or imagery are reused.

## What the capture says about the site's motion stack

- No GSAP, ScrollTrigger, Lenis, Three, Lottie or Framer Motion detected. No WebGL or video.
- `animations` includes several `scrollable-train` CSSAnimations with `duration: "auto"`. In `getAnimations()`, `auto` duration with a timeline is the signature of a **scroll- or view-timeline-driven** animation. Each instance has its own from/to range, so the animation is tied to each section's scroll position.
- `animations` also includes `pulse-station` (3000ms, infinite) and a 120s `tweets` marquee (already covered, skipped).
- The hero card and intro show no visible movement in the captured frames (`intro-0ms` to `intro-3500ms` match within 1–2px). There is no real load-in to describe.
- `hovers` covers seven elements. Only the CTA ("All Aboard") has a box-shadow change; the others are colour or filter changes (skipped).
- Keyframes defined but **not running** at capture time: `balloon-float`, `balloon-morph`, `ship-fill`, `ship-run`, `ship-arrive`, `trainOneAnimation`, `trainTwoAnimation`. Not described here. Could be run in later states.
- Cookie banner (Osano) animations are present in the transitions list. They are third-party UI and not relevant.

---

## 1. Scroll-linked train marker on a vertical rail

**Category:** scroll (progress indicator / timeline)

**What you see:** A vertical line runs down the left side of the page, with a station node (small ring) at the start of each section. A small train-shaped marker rides along the line as you scroll. The marker is drawn in the accent colour of its section: teal in the deploy and network sections, orange in the scaling section. At each station node a soft ring pulses outward and fades. The marker is always inside the section it belongs to, so it moves down the rail as the section scrolls past.
- Frames: `scroll-02.png` (marker near the first section, around y≈710), `scroll-04.png` (marker at y≈216–326 in the deploy section, teal), `scroll-05.png` (marker at y≈608–718, next station visible), `scroll-06.png` (marker at y≈160–268, network section), `scroll-07.png` (marker at y≈396–505, orange, scaling section), `scroll-08.png` (marker at y≈324–432, monitoring section), `scroll-10.png` (marker at y≈136–244, workflow section).
- The rail is a thin line with a slightly brighter lower part. The station ring and the marker share the same colour.

**Trigger:** Scroll position. Each `scrollable-train` runs over its own section's scroll range, so each section gets its own run from top to bottom.

**What moves:**
- Train marker: `transform: translateY(...)` along the rail. Per-section ranges from capture.json:
  - 100px → 320px (first section)
  - 40px → 440px
  - 130px → 540px
  - 130px → 360px
  - 130px → 300px
  All with `linear` easing and `iterations: 1`.
- Station ring: `pulse-station` keyframes. `transform: scale(0)` → `scale(1)` and `opacity: 1` → `0.1`, with opacity held at 1 until 45%. Easing `cubic-bezier(0.25, 0.1, 0.25, 0.8)`.
- Rail colour: changes per section (teal, orange, blue-teal). Colour is set per section, not animated.

**Timing:**
- Train movement: **scroll-linked, 0–100% over the section's scroll range**. Exact duration is `auto`, so the range is the section height in scroll pixels. The translate distances above are exact (capture.json).
- Station pulse: **3000ms infinite, linear timing function on the animation with cubic-bezier keyframes** (capture.json `animations`, exact).

**Technique:**
- Scroll-driven CSS animation: `animation-timeline: view()` (or `scroll()`) on the marker, with `animation-range` set to the section's enter and exit, and `@keyframes` for `translateY`. This matches `duration: auto` in the capture.
- Pulse rings are plain CSS `@keyframes pulse-station` on an SVG `circle`, with `transform-origin: center`.
- Fallback without scroll-timeline support: a single scroll listener sets `translateY` by each section's progress. Estimated.

**Settings worth exposing:**
- Rail length and marker distance (the translate ranges)
- Marker shape (train, dot, arrow)
- Marker and rail colours per section (use accent tokens)
- Pulse on/off, pulse period (default 3000ms), pulse size (scale range)
- Stations per section (or none)
- Reduced motion: keep the marker at the section start, no pulse

**Vibe tags:** techy, minimal, calm, playful

**Voice phrases:**
- "add a timeline where a marker moves down as I scroll"
- "make a progress line that follows the scroll position"
- "a dot that travels along a vertical line on scroll"
- "pulsing station markers on a timeline"

**Build difficulty:** easy (CSS: `animation-timeline: view()` plus `@keyframes`; add a small JS fallback for browsers without scroll-timeline)

---

## 2. Glow-and-sheen CTA button on hover

**Category:** hover (button)

**What you see:** The primary call-to-action is a pill-shaped magenta-to-violet button. At rest, it has a lighter top band, a sheen layer that sits over the upper part of the button. On hover, a soft purple-magenta glow spreads outward from the button's edge, and the sheen layer changes size.
- Frames: `scroll-17.png` (button at rest in the footer section; the top sheen band is visible). The hover before/after crops (`hover-07-before.png`, `hover-07-after.png`) do not clearly show the button, because the element is marked `moving: true` and the crop missed it. Treat the visual before/after as **not confirmed**. Rely on the computed-style data.
- Computed style after hover (capture.json `hovers[6]`): `box-shadow: rgba(0,0,0,0) 0 0 0 0, rgba(0,0,0,0) 0 0 0 0, rgba(180,40,180,0.5) 0 0 12px 0, rgba(102,43,223,0.5) 0 0 32px 0`. Background is transparent at the element level (the gradient is on a child or pseudo-element).

**Trigger:** Hover on the button.

**What moves:**
- Outer glow: `box-shadow`, two coloured shadows (magenta 12px blur, violet 32px blur) at 0.5 alpha. The rest state has no glow.
- Sheen layer: `background-size` on a gradient layer, listed in the transition as `background-size, box-shadow`. The exact from and to values are not in capture.json, so the change is inferred from the transition list only.

**Timing:**
- `background-size, box-shadow`: **0.25s cubic-bezier(0.4, 0, 0.2, 1)** (capture.json, exact).
- Sheen values before and after: **not captured**. Estimated: the band grows or shifts on hover, about 20–30% change in size.

**Technique:**
- Button uses a linear gradient background with an inner layer or pseudo-element for the sheen. Animating `background-size` on that gradient gives the sheen movement without repainting the whole button.
- Glow is a plain `box-shadow` transition. Two stacked shadows give a tight bright edge plus a soft wide haze.

**Settings worth exposing:**
- Glow colours (two stops) and blur radii (12px, 32px)
- Glow alpha on hover (0.5 here)
- Sheen on/off and its size change
- Transition duration (default 0.25s) and easing
- Reduced motion: keep the glow, drop the sheen movement

**Vibe tags:** bold, playful, techy, premium

**Voice phrases:**
- "add a glowing hover effect to the button"
- "make the CTA light up with a purple glow on hover"
- "add a sheen on the button that moves on hover"

**Build difficulty:** easy (CSS: `box-shadow` and `background-size` transitions on a gradient layer)

---

## 3. Train doors part to reveal a moving scene (candidate, low confidence)

**Category:** scroll (reveal / scene transition)

**What you see:** Partway down the page, a dark scene shows two rounded door panels with a narrow gap between them. The gap shows text fragments. The doors and a train-like element inside them are positioned at the centre of the section.
- Frames: `scroll-15.png` (the counter section above, dark scene below), `scroll-16.png` (the two door panels with rounded frames and a gap), `scroll-17.png` (the CTA appears inside the lower part of the same scene). Zoomed crop: `/private/tmp/claude-501/-Users-rehan-Projects-Lively/b857fc6b-a3f9-4ec4-b578-79ec93def9db/scratchpad/crops/r16_doors.png`.
- Only one frame shows the doors, so the opening motion is **not captured**. The gap alone does not prove that the doors slide apart on scroll.

**Trigger:** Not confirmed. Likely scroll position (section enters viewport), but no captured frame shows the change.

**What moves (from transitions only):**
- `#door-left` and `#door-right`: `transform`, 0.25s, `cubic-bezier(0.215, 0.61, 0.355, 1)`.
- `#masked-train`: `transform`, 1s, `cubic-bezier(0.19, 1, 0.22, 1)`.

**Timing:** door 0.25s ease-out; train 1s expo ease-out (from capture.json transitions, exact). Trigger timing is unknown.

**Technique:** Two door panels with a `transform` on each leaf, plus a masked content layer that slides into view inside a clip. Likely toggled by a class change when the section enters the viewport.

**Settings worth exposing:** door count, slide distance, open duration, the masked content, trigger threshold.

**Vibe tags:** playful, bold, retro

**Voice phrases:** "make the panels open like doors when I scroll to them"; "add a reveal where two doors slide apart"

**Build difficulty:** medium (CSS transforms plus an IntersectionObserver to toggle a class)

**Recommendation:** Do not build from this capture alone. Capture a short scroll sequence through this section (scroll steps of 0.2 viewport) before committing to it.

---

## Skipped (already in the library or not distinctive)

- Flip-board counters ("LOGS", "USERS / SERVICES / DEPLOYMENTS / REQUESTS" with digits): rolling number counter, already in the library.
- Logo and testimonial marquees (`tweets` 120s marquee with edge fade): edge-fade marquee, already in the library.
- `agent-shimmer` and `shimmer` background sweeps: shimmer text, already in the library.
- `ai-border-spin` and `ai-glow-rotate` (orbiting border light): already in the library.
- `collapsible-slide-*`, `accordion-slide-*`, `modal-*`: standard disclosure and modal transitions, not distinctive.
- Deploy button, nav link and secondary button hover: colour and filter changes only.
- Cookie banner (Osano) animations: third-party UI.
- Defined but not running at capture time: `balloon-float`, `balloon-morph`, `ship-fill`, `ship-run`, `ship-arrive`, `trainOneAnimation`, `trainTwoAnimation`. Re-capture if they turn out to be interesting.
