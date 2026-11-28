# Motion spec: clerk.com (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/clerk/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- Libraries detected: Three.js (flag `three: true`) and one WebGL context (`webgl: 1`). No GSAP, Lenis, Framer Motion or Lottie. The WebGL canvas is not identified in any frame, so no WebGL effect is specced. Worth a targeted capture if we want it.
- `animations` holds only 5 entries: two `tabs-fade` helpers (duration `auto`, which suggests a scroll or view timeline), and three `marquee` tracks (100 s, 57 s, 44 s, with negative delays so the rows start out of phase). The marquees are covered by the edge-fade marquee we already have.
- `keyframes` (9 entries) includes `fade-in`, `letter-reveal` (blur 2 px to 0), `blink`, `float` (0 to -0.75 rem), `spin`, `pulse`. The `blink`, `float` and `pulse` durations are not in `animations`, so their use is unconfirmed.
- The tab-fade keyframes animate custom properties (`--tabs-fade-start`, `--tabs-fade-end`). The `animation-timeline` text was not captured, so the timeline is unverified.
- `transitions` (150 entries, 51 KB) is the richest source. The spring-style `linear()` easings in it are the main finding (Component 1). Everything else is a standard 0.15 to 0.45 s colour or opacity change with `cubic-bezier(0.33, 1, 0.68, 1)` or `cubic-bezier(0.4, 0, 0.2, 1)`.
- Load-in frames (`intro-0ms` to `intro-3500ms`) differ from each other. The page loads with the auth demo already playing (see Component 2).
- Scroll frames are sampled every 0.7 viewport. `scroll-01-300ms` and `scroll-01-700ms` show the typed input moving on, so the auth demo runs during scroll too.
- Hover pairs are text links and a grid cell. Only `hover-09` (framework grid) shows a visible change beyond colour (Component 3).

---

## Component 1: Spring easing baked into CSS `linear()`

**Name:** Spring-curve easing (baked)
**Category:** micro-interaction (easing technique, applies to press and reveal)

**What you see:** Small UI pieces overshoot slightly and settle, which reads as physical and bouncy without being cartoonish.
- Icon "bubble" row in the hero pill (`intro-0ms.png` around x 1080 to 1320, y 310 to 355: a stack of round brand-style icons next to a dark "Copy prompt" button). The same icon row appears in the "Build with agents" chip in `scroll-09.png` (around x 120 to 318, y 577 to 605).
- A press effect on the same pill (a `--prompt-press` custom property runs on the row).
- A width bar that grows with the same overshoot (`div.w-(--bar-w)` in `transitions`).

**Trigger:** Not captured directly. The bubble row transitions are most likely hover or press states of the pill (estimated). The press property name suggests a `:active` state. The bar is probably a value change.

**What moves:**
- Bubble spans: `translate`, `opacity` and `scale` together, 0.35 s each, all on the same spring-style curve.
- Press: a custom property `--prompt-press` on the row, 0.3 s. Its curve rises to about 0.38 by 11% of the duration, overshoots to about 1.01 near 44%, then settles to 1.
- Bar: `width`, 0.35 s.

**Timing (exact from capture.json):**
- Bubble: 0.35 s (translate, opacity, scale in parallel). Curve sampled at 12 points (0 to 100% in steps of 9.09%). Example from the record: `linear(0 0%, 0.1812 9.09%, 0.4669 18.18%, 0.6943 27.27%, 0.8403 36.36%, 0.9233 45.45%, 0.9664 54.55%, 0.9869 63.64%, 0.9958 72.73%, 0.9992 81.82%, 1.0003 90.91%, 1 100%)`. The peak is about 1.000, so this one barely overshoots.
- Bar: 0.35 s. Curve `linear(0 0%, 0.2658 9.09%, 0.6328 18.18%, 0.8659 27.27%, 0.972 36.36%, 1.0063 45.45%, 1.0109 54.55%, 1.0073 63.64%, 1.0034 72.73%, 1.0012 81.82%, 1.0002 90.91%, 1 100%)`. Peak about 1.011, so about 1% overshoot.
- Press: 0.3 s, 10 samples. Curve `linear(0 0%, 0.3763 11.11%, 0.782 22.22%, 0.9614 33.33%, 1.0079 44.44%, 1.0098 55.56%, 1.0045 66.67%, 1.0012 77.78%, 1.0001 88.89%, 1 100%)`. Peak about 1.01, so a small bounce.
- The record holds 10 distinct `linear()` curves. The three above are the main ones.
- Other transitions on the same site use `cubic-bezier(0.33, 1, 0.68, 1)` at 0.15 to 0.45 s, which is not bouncy.

**Technique:**
- Generate a spring curve in code (solve a damped spring for a fixed set of time samples) and write it as a `linear()` easing string.
- Apply it as `transition-timing-function` on `transform`, `opacity` and `scale`. Keep the transition duration fixed; the spring shape is in the easing.
- Each curve is one string with about 10 to 12 stops. Using a larger number of stops smooths the curve but costs more CSS.
- Browser support: `linear()` is in current Chrome, Edge, Firefox and Safari. Fall back to a `cubic-bezier` for older browsers (for example `cubic-bezier(0.34, 1.4, 0.64, 1)`, an estimated stand-in, not captured).

**Settings worth exposing:**
- Spring stiffness and damping (these generate the curve)
- Overshoot amount (percent; the captured curves are about 0 to 1%)
- Duration (default 300 to 350 ms)
- Which properties get the spring (transform only, or opacity too)
- Fallback to `cubic-bezier` on unsupported browsers

**Vibe tags:** premium, playful, minimal, techy

**Voice phrases:**
- "make the hover bounce like a spring"
- "add a springy overshoot to the button press"
- "bouncy easing without a library"
- "make the icons wobble into place"

**Build difficulty:** easy (CSS, plus a short script to generate the curve string)

---

## Component 2: Auth demo card stack with typed input

**Name:** Depth-stacked demo with typed input
**Category:** text / product demo (looping sequence)

**What you see:** Three sign-in and sign-up cards sit side by side, with the centre card in focus. The side cards are faded, smaller and blurred. In the centre card, a fake pointer moves to the email field and the address is typed letter by letter. A "Last used" badge sits on the Google button.
- Frame evidence: `intro-0ms.png` (cards shown, side cards faded, centre card sharp). `intro-400ms.png` (the side content starts to appear, faded). `intro-2000ms.png` (cursor on the centre card, email field still empty). `intro-3500ms.png` (the field reads "chris" with a caret). `scroll-01-300ms.png` ("chris.walker@exampl" with the caret) and `scroll-01-700ms.png` (full "chris.walker@example.com" with the caret). The typing runs beyond the initial load.
- The "Last used" badge is a small tag, offset on the Google button, and appears in every frame.

**Trigger:** Automatic on load and when the block enters the viewport (estimated). It loops.

**What moves:**
- Centre card: stays sharp and in front.
- Side cards: lower `opacity`, `filter: blur()`, and a small `scale` or offset (estimated from frames).
- Email field: text is typed one character at a time. A caret blinks at the end.
- Fake pointer: moves from the card's edge into the email field before typing starts.
- The "blink" keyframes (captured, `opacity` 1 to 0 at 50%) is a likely source for the caret. The duration is not recorded.

**Timing:**
- Typing: not captured. From the frames, the full address appears between about 3.5 s and the next scroll step. Estimated: about 40 to 80 ms per character.
- Caret blink: keyframes captured (1 at 0%, 0 at 50%, 1 at 100%). Duration not recorded. Estimated: about 1 s per cycle.
- Card and fake-pointer motion: not captured. Estimated 0.4 to 0.6 s moves.

**Technique:**
- A small state machine: idle, move pointer, focus field, type text, pause, reset, loop.
- Typing: JS `setTimeout` loop that appends one character at a time to a value.
- Depth: CSS `filter: blur()`, `opacity` and `transform` on the side cards, set from the state.
- Caret: the `blink` keyframes in CSS.
- The site uses a real input with a fake pointer on top, not a video.

**Settings worth exposing:**
- Typed text and typing speed (ms per character)
- Pause at the end and before reset
- Blur amount and opacity for the side cards
- Loop on or off, and loop delay
- Which card is in focus (cycle through the cards, or stay on the centre)
- Show or hide the fake pointer

**Vibe tags:** premium, techy, minimal

**Voice phrases:**
- "a login form that types itself in a loop"
- "a demo card stack with the centre card in focus"
- "animate a fake typing cursor in an input"
- "show a product demo that types the email for you"

**Build difficulty:** medium (small JS state machine plus CSS for blur and depth)

---

## Component 3: Framework grid cell with icon swap and label reveal

**Name:** Outline-to-solid icon swap with label reveal
**Category:** hover (grid cell)

**What you see:** A bordered grid of framework logos. On hover, one cell changes from a thin outline icon with no text to a solid light icon with a label beneath it. A faint dot-grid fill appears in the cell.
- Frame evidence: `hover-09-before.png` (outline icon, no label, no dot fill). `hover-09-after.png` (solid icon disc, label "Next.js" below, dot fill behind the cell).
- The grid itself is shown in `scroll-05.png` area around the "Frameworks" section (dark background, thin cell borders).

**Trigger:** Hover on one grid cell.

**What moves:**
- Icon: outline to solid (swap between two assets or two SVG states, not a stroke animation).
- Label: appears under the icon.
- Dot-grid background: fades in behind the cell.
- Cell border colour and `z-index` change so the hovered cell sits above its neighbours.

**Timing (exact from capture.json where marked):**
- Cell: `border-color`, `z-index` 0.3 s, `cubic-bezier(0.4, 0, 0.2, 1)` (exact, from the computed style of the hovered cell in `hovers`, `hover-09`).
- Dot-grid fill: an element with `opacity` 0.15 s, `cubic-bezier(0.4, 0, 0.2, 1)` (exact value, target `span.absolute.inset-0.-z-10`, likely the dot layer, unconfirmed).
- Icon swap and label: not recorded in `transitions`. Estimated 0.15 to 0.3 s.

**Technique:**
- CSS only. Two stacked layers (outline and solid icon) with `opacity` toggled on `:hover` or `group-hover`.
- Label in normal flow, revealed with `opacity` or `translate`.
- Dot-grid is a background image or a pattern layer with `opacity` changed on hover.
- Cell `z-index` raised on hover so the outline does not get clipped.

**Settings worth exposing:**
- Hover transition duration (default 0.3 s)
- Swap type: opacity crossfade, or slide
- Label on or off
- Dot-grid pattern on or off, and its density
- Border highlight colour

**Vibe tags:** techy, minimal, premium

**Voice phrases:**
- "swap the outline icon for a solid one on hover"
- "show the label under the logo when you hover the card"
- "add a dot grid to the card on hover"

**Build difficulty:** easy (CSS)

**Honest note:** The weakest of the three. The outline-to-solid swap is a common card hover. It is included because the dot-grid fill and the layered swap are clean and reusable, and the timing is recorded.

---

## Not specced (checked, nothing distinctive)

- Nav and text-link hovers (`hover-00` to `hover-08`): colour, background and border changes only, 0.1 to 0.3 s.
- Multi-row marquees of agent command chips and testimonial text (`marquee` 100 s, 57 s, 44 s with negative delays): covered by the edge-fade marquee we already have.
- Keyframe `letter-reveal` (blur 2 px to 0 with opacity): covered by the blur-rise reveal we already have.
- Keyframe `float` (0 to -0.75 rem loop): a standard bob, not captured in use.
- `tabs-fade` custom-property animation on the tab strip: edge fade on a scrolling tab row. Possibly scroll-driven, but unverified. Not specced.
- Three.js and WebGL (detected, not identified in any frame): no spec. Needs a targeted capture.
- Radar-style light cone and dot field in the dark "Bot Detection" card (`scroll-04.png`): likely a canvas or CSS gradient, not confirmed. No spec.

---

## Summary for the index

| Effect | Category | Difficulty |
|---|---|---|
| Spring-curve easing (baked `linear()`) | micro-interaction / easing | easy |
| Auth demo card stack with typed input | text / product demo | medium |
| Outline-to-solid icon swap with label reveal | hover | easy |
