# Motion spec: vercel.com (hero + scroll sections)

Source capture: `/Users/rehan/Projects/Lively/library/captures/vercel/` (capture.json + frames).
Purpose: motion pattern and technique only. No code, copy, logos or imagery are reused.

## What the capture says about the site's motion stack

- `libraries`: `three: true`, `webgl: 1`. No GSAP, ScrollTrigger, Lenis, Framer Motion or Lottie.
- `animations` (getAnimations) is **empty**. The keyframes below are in the stylesheet, but no running instance was captured, so **no durations or delays** exist for the keyframe-based effects. Those are marked "estimated".
- `transitions` (exact values): header `opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1)`, nav and button colour changes `0.15s`.
- `keyframes` (CSS @keyframes text) contain the useful motion. Most of it is generic (fade, slide, shimmer, marquee, border trail, cmdk overlay). Three sets are distinctive, see below.
- Frame data notes:
  - `intro-0ms.png`, `intro-400ms.png` and `intro-1000ms.png` are byte-identical (same md5). Nothing visible changes until about 1–2 s.
  - `scroll-01.png`, `scroll-01-300ms.png` and `scroll-01-700ms.png` are byte-identical. Within this capture, there is no visible motion between 300 ms and 700 ms after the scroll step, so scroll reveals either finish within 300 ms or the step did not change the frame.
- Hover pairs (`hover-00` to `hover-09`) show only colour, background and 1px-ring changes at 0.15s. Skipped as plain colour changes.

---

## 1. Soft shadow bloom under a floating object

**Category:** load-in (background / object)

**What you see:** The hero shows a large black triangle on an off-white background. The object has no shadow at first. About 1–2 s in, a soft grey shadow and a faint radial halo appear around and under it. By 3.5 s the shadow is wider, softer and lighter, so it reads as the object lifting slightly off a surface.
- Frames: `vercel/intro-0ms.png` (no shadow), `vercel/intro-1000ms.png` (identical to 0 ms, still no shadow), `vercel/intro-2000ms.png` (shadow and halo visible, darker and tighter), `vercel/intro-3500ms.png` (shadow larger, lower opacity, halo spread wider).
- The triangle's position and size do not change between frames. Only the shadow and halo change.

**Trigger:** Page load. Starts after about 1 s and keeps settling until about 3.5 s. Not tied to scroll or pointer (not confirmed).

**What moves:** Shadow and halo, not the object.
- Shadow opacity: 0 → visible (about 0.3–0.5 at 2 s, lower at 3.5 s).
- Shadow blur radius: tight → wide (estimated 10px → 40px).
- Shadow offset Y: small → larger, so it looks like the object is rising (estimated).
- Halo: a soft white/grey radial glow behind the top of the object, fading in.

**Timing:**
- Start about 1000–2000 ms after load. Frames show the change between 1000 ms and 2000 ms, so this is an estimate.
- Duration to settle: about 1.5–2.5 s. **Estimated** (no `animations` entry was captured).
- Easing: ease-out (estimated, based on fast visible change early and slow change late).

**Technique:** The `libraries.three` flag and `webgl: 1` mean the object is probably a Three.js (WebGL) canvas with a real shadow or ambient-occlusion pass. The capture has a `canvas.absolute.inset-0.block` element in its transitions, which supports this, but the shader is not confirmed. A CSS version is a close approximation: an element with a `filter: drop-shadow()` plus a blurred ellipse below it, animated with `@keyframes`, with the halo as a `radial-gradient` on a pseudo-element.

**Settings worth exposing:**
- Start delay (ms)
- Settle duration (ms)
- Shadow max blur and max opacity
- Shadow Y offset
- Halo on/off and halo colour
- Easing curve
- `prefers-reduced-motion`: show the final state without animation

**Vibe tags:** premium, minimal, calm, bold

**Voice phrases:**
- "add a soft shadow that fades in under the logo"
- "make the hero object lift off the page on load"
- "give the hero shape a slow shadow bloom"
- "add a halo behind the floating triangle"

**Build difficulty:** medium (CSS plus one `@keyframes` for the shadow). Hard if you want a real WebGL shadow pass.

---

## 2. Card deck swap (sideways peek and return)

**Category:** hover / loop (stacked cards)

**What you see (inferred from keyframes):** A stack of two cards swaps places. The front card slides left and tilts counter-clockwise and fades to 50% opacity, while the back card slides right and tilts clockwise and comes to the front. The reverse keyframes bring them back. In the captured frames the card-stack area is the "Sandbox" card (`vercel/scroll-06.png`, right-hand card with a grid of tilted cards behind a centre icon). The swap itself is **not** visible in any frame, so the trigger and the element mapping are unconfirmed.
- Frames: `vercel/scroll-06.png` (stacked card background in the "Sandbox" tile). No swap frame was captured.

**Trigger:** Unknown. The keyframes exist, but no element was captured using them. Likely candidates are hover over the stack, or a timed loop. Mark as unconfirmed.

**What moves (from the keyframe text):**
- Left card: `translate(0,0) rotate(0)` → `translate(-80px) rotate(-6deg)` at 50% → back to `translate(0) rotate(0)` at 100%. Opacity goes to 0.5 at the end and `z-index` drops to 0.
- Right card: `translate(0,0) rotate(0)` → `translate(80px) rotate(6deg)` at 50% → back. `z-index` goes to 10 at the end.
- A `-reverse` pair runs the same shape in reverse: the card that was at the back comes to the front with `z-index` 10.

**Timing:**
- Keyframe mid-point at 50%, so it is a symmetric out-and-back motion.
- Total duration: **estimated 0.6–0.8 s**, ease-in-out (no `animations` entry was captured).
- Stagger between the two cards: none (both run together).

**Technique:** Two absolutely positioned card layers with `transform` on each, plus a `z-index` change at the end of the keyframes so the card swap happens at the right moment. Opacity drop on the front card keeps it readable. Use CSS `@keyframes` on transform, opacity and z-index. Keep `z-index` out of the interpolated range so it snaps.

**Settings worth exposing:**
- Peek distance (px) and tilt (deg)
- Duration and easing
- Trigger: hover, click, scroll-into-view, or timed loop
- Front-card opacity at the midpoint
- Number of cards (2 or more, with the same logic)

**Vibe tags:** playful, techy, minimal, premium

**Voice phrases:**
- "make the cards swap when I hover the stack"
- "add a card deck that peeks left and right"
- "shuffle the two cards with a small tilt"
- "make the stacked cards flip places"

**Build difficulty:** easy (CSS keyframes, `z-index` snap).

---

## 3. Chat bubble settle (small overshoot nudge)

**Category:** micro-motion (UI element settle)

**What you see:** The chat bubbles in the "Agents" card (`vercel/scroll-05.png`: "@data-agent How did revenue trend last quarter by region?" and the two replies below it) sit in a stack with small tails. The `bubble-nudge` keyframes make a bubble jump up slightly, overshoot, dip below its resting position, and then settle with a very small final wobble. The bubble also scales up slightly at the top and down slightly at the bottom, so it feels soft and physical rather than a plain slide.
- Frames: `vercel/scroll-05.png` shows the bubble stack at rest. The bubble motion is not visible in any frame, so the motion is confirmed only from the keyframe text.

**Trigger:** Unknown. Probably when the bubble appears or when the card enters the viewport. The stylesheet has no trigger, so mark as unconfirmed.

**What moves (from the keyframe text):**
- 0% and 100%: `translateY(0)`, `scale(1)` (rest).
- 25%: `translateY(-6px)`, `scale(1.03)` (lift and slight overshoot).
- 55%: `translateY(1.5px)`, `scale(0.995)` (dip below rest).
- 80%: `translateY(-0.5px)`, `scale(1.002)` (tiny final wobble).
- Ends at rest.

**Timing:**
- Keyframe percentages: 0 / 25 / 55 / 80 / 100.
- Total duration: **estimated 0.6–0.9 s**. No `animations` entry was captured.
- Easing: not specified in the keyframes. Use an ease-out per segment, or a spring-like curve.

**Technique:** CSS `@keyframes` on `transform` only. The overshoot and wobble come from the keyframe percentages, not from a spring solver. Keep the translate values small (1–6px) and scale changes under 4%.

**Settings worth exposing:**
- Lift height (px) and overshoot scale
- Number of wobbles (1 or 2)
- Duration
- Trigger: on mount, on enter, on hover
- Stagger between siblings (for a chat list)

**Vibe tags:** playful, soft, calm, retro

**Voice phrases:**
- "make the chat bubble bounce when it appears"
- "add a little jelly settle to the message"
- "give the bubbles a small overshoot"
- "make the card content nudge into place"

**Build difficulty:** easy (CSS keyframes only).

---

## Effects checked and skipped

- **Hover colour and background changes** on the nav buttons and list rows (`hover-00` to `hover-09`, 0.15s). Plain colour changes.
- **Shimmer / gradient text sweep** (`thinking-loader`, `loading`, `Ckk_Qa_loading`). Already in the set as shimmer text.
- **Orbiting border light** (`border-trail`, offset-distance 0 → 100%). Already in the set.
- **Logo marquee and logo carousel** (`marquee`, `pFnISG_scroll`, `logo-carousel`). Similar to the edge-fade marquee already in the set.
- **Blur-out letter reveal** (`HXoBNa_letterReveal`: opacity 0, blur 4px, scale 1.3). Possibly distinctive, but no element or trigger was captured, so it is **not specced**. Worth a live check if text effects are next.
- **Blue glow pulse** (`blue-glow`, box-shadow 10/20px → 30/60px). Simple breathing glow, easy, not picked.
- **Plain fades and slides** (`fade-in`, `slide-in`, `show`/`hide` with translate vars). Generic.
- **SVG stroke draw** (`knmcua_drawPath`) and **height fluctuate** (`eaE5iq_fluctuate`). Common patterns, no clear site-specific use captured.
