# Motion spec: stripe.com (hero + logo strip + stats)

Source capture: `/Users/rehan/Projects/Lively/library/captures/stripe/` (capture.json + frames).
Purpose: motion pattern and technique only. No code, copy, logos or imagery are reused.

## What the capture says about the site's motion stack

- **No CSS @keyframes** were found in the stylesheets (`keyframes: []`).
- `document.getAnimations()` returned one item only: a `detect-scroll` CSS animation on the nav (not relevant here).
- So the notable motion is **JavaScript / WebGL driven**, not CSS keyframes. Most of it will not appear in `getAnimations()`.
- Libraries detected: **Three.js** (`three: true`) with **WebGL 2**. No GSAP, ScrollTrigger, Lenis, Framer Motion or Lottie.
- Transition data shows a `div.single-wave__static` element with `opacity 0.25s linear`. That suggests a live WebGL layer with a static fallback image that cross-fades in.

---

## 1. Flowing ribbon gradient background

**Category:** background (WebGL)

**What you see:** A large, soft, multi-colour ribbon fills the right half of the hero. It slowly bends and drifts, and its shape is different in every frame. Colours run from pale blue through orange and magenta to violet. The edges are soft and slightly blurred, so it reads as silk or light rather than solid shapes. The left side of the hero stays white so the text stays readable.
- Frames: `intro-0ms.png`, `intro-400ms.png`, `intro-1000ms.png`, `intro-3500ms.png`, `scroll-00.png`, `scroll-01-300ms.png`.
- Comparing `intro-0ms` with `intro-3500ms` shows the ribbon's angle, width and position changing. The ribbon also sits further right and at a different angle in `scroll-00`. It is a continuous animation, not a one-off load-in.

**Trigger:** Always on while the hero is in view (starts on page load). Stops or dims when scrolled away (not confirmed by the data).

**What moves:** The ribbon geometry or shader, not DOM elements. The ribbon's shape changes over time.
- Probably a WebGL canvas with a shader or a deformed mesh, drawn behind the hero text.
- A static fallback image (`div.single-wave__static`) is faded out with `opacity 0.25s linear` once WebGL is ready. This avoids a blank hero before the shader starts.

**Timing:**
- Fallback cross-fade: **0.25s, linear** (from transition data).
- Ribbon loop speed: **estimated**. Visible change over about 3.5s is a slow drift. Estimate 0.05–0.15 cycles per second.
- No load-in delay was captured; the ribbon is already present at 0ms.

**Technique:** Three.js (`three` detected) on a WebGL 2 canvas. The `single-wave` class name and the static layer suggest a shader-based wave with a poster image. Confirm the geometry (shader vs mesh) by reading the page source if you need it. Do not copy it.

**Settings worth exposing:**
- Speed (time scale)
- Amplitude (how far the ribbon bends)
- Softness / blur of the edges
- Colour stops (array of 3–5 colours)
- Position and size (anchor side, width as % of viewport)
- Pointer influence on/off
- Fallback image on/off (for slow devices)
- `prefers-reduced-motion`: freeze to a single frame

**Vibe tags:** premium, fluid, soft, ambient, modern, calm

**Voice phrases:**
- "add a flowing gradient background to the hero"
- "make a WebGL ribbon behind the headline"
- "add a slow moving colour wave background"
- "make the hero background silky and animated"

---

## 2. Rolling number counter (live stat)

**Category:** text (number animation)

**What you see:** A small inline stat next to a label. The number's digits change rapidly, and each digit is clipped at its baseline. The digits look as if they are rolling up into place. Within about 2 seconds, the value reaches a fixed long-decimal value and stays there. The placeholder is shown as `[label]: 1.74283954%`.
- Frames: `intro-0ms.png` (`1.74` partly visible), `intro-400ms.png` (`1.74283`), `intro-1000ms.png` (`1.7428395`), `intro-2000ms.png` (`1.74283953%`), and `scroll-00.png` (final `1.74283954%`).
- Zoomed crops (scratchpad): `counter-big-intro-0ms.png`, `counter-big-intro-400ms.png`, `counter-big-intro-1000ms.png`, `counter-big-intro-2000ms.png`.
- The number has more digits in each later frame, so the value is being revealed from left to right. The number is not a simple integer count-up.

**Trigger:** On page load, once the hero is visible.

**What moves:** One text node (or a row of per-digit spans) inside a container with `overflow: hidden`. Each new digit slides up from below the baseline. The trailing decimals update fastest.
- Frames show a partly cut-off bottom edge on the digits, so the container is clipping them.

**Timing:**
- Total duration: **estimated 1.5–2.5s**. The value is settled by the 2000ms frame.
- Easing: **estimated** ease-out (fast start, slow finish).
- Per-digit stagger: **estimated** a few tens of ms between digits.
- No CSS animation exists for this, so the exact values are not in `capture.json`. Treat all timing as estimates.

**Technique:** Most likely `requestAnimationFrame` JavaScript that sets the text on each frame, or per-digit spans with a transform. Not visible in `getAnimations()`. The overflow clip on the container creates the roll effect.

**Settings worth exposing:**
- Target value and decimals
- Start value (0 or a pre-set number)
- Duration
- Easing (ease-out, linear, spring)
- Roll direction (up / down)
- Per-digit stagger on/off
- Prefix / suffix (`%`, `$`, `+`)
- Separator (commas)

**Vibe tags:** techy, data-driven, precise, premium, kinetic

**Voice phrases:**
- "add a counter that rolls up to a number"
- "make a live stat that ticks up"
- "add a rolling digit counter"
- "animate this metric counting up"

---

## 3. Logo carousel marquee with edge fade

**Category:** load-in / background (continuous scroll)

**What you see:** A horizontal strip of logos moves slowly to the left in a loop. The items fade at the edges as they come in and go out. The strip sits between the hero and the next section.
- Frames: `intro-0ms.png` (first item near x≈169), `intro-400ms.png`, `intro-1000ms.png`, `intro-3500ms.png` (the first item has moved off the left edge). Also `scroll-01-300ms.png` vs `scroll-01-700ms.png`: the same items sit about 21px further left 400ms later.
- The horizontal motion is independent of the vertical page scroll in those two frames, so it is a marquee and not a scroll-linked move.

**Trigger:** Always on, continuous, starts on page load.

**What moves:** The row of logo items (`li.logo-carousel__item`) translates horizontally in a loop. Each item's `opacity` changes at the edges.
- Transition data: `li.logo-carousel__item`, `opacity 0.15s linear` (as items enter or leave the visible area).

**Timing:**
- Speed: **estimated 20–50 px/s**. The two frame pairs disagree on the exact value, so treat it as a range.
- Edge fade: **0.15s linear** (from transition data).
- The loop length and any pause on hover were not captured.

**Technique:** A JavaScript-driven horizontal translate (or a CSS transform animation applied outside `getAnimations()`), with a duplicated track for a seamless loop. Opacity is toggled on items as they reach the edges. Not a library: no Lenis, GSAP or Framer was detected.

**Settings worth exposing:**
- Speed (px/s) and direction (left / right)
- Gap between items
- Edge fade width (px)
- Pause on hover on/off
- Number of items and duplicate count for the loop
- Item height and grayscale on/off
- `prefers-reduced-motion`: stop the loop

**Vibe tags:** calm, trustworthy, minimal, clean, corporate

**Voice phrases:**
- "add a logo marquee with fading edges"
- "make a slow infinite logo strip"
- "add a logo carousel that scrolls to the left"
- "add a scrolling row of partner logos"

---

## Not picked (and why)

- **Nav and button hover colour and arrow changes** (`hover-00` to `hover-09`): mostly colour changes over 0.24s to 0.3s with `cubic-bezier(0.25, 1, 0.5, 1)` or `cubic-bezier(0.45, 0.05, 0.55, 0.95)`. Good easing references, but not distinctive. The primary button arrow nudges via a `g.arrow-group` transform (0.3s) and is worth a small note if we need a CTA hover later.
- **Particle dot-clouds and starburst line fields** (in the "agentic commerce", "global" and "powering" cards, e.g. `scroll-06.png`, `scroll-07.png`, `scroll-14.png`): look distinctive, but the frames are static snapshots. The motion is not confirmed by the data. Good candidate for a follow-up capture (several frames of the same card, about 200ms apart).
- **Scroll-triggered card reveals**: `scroll-01.png` shows a blank hero region mid-scroll. This is probably a transition or capture-timing artifact, not confirmed. Not picked.

## Limitations

- Capture used fixed time points (0ms, 400ms, 1000ms, 2000ms, 3500ms) and scroll steps of 0.7 viewport. Speeds and durations for JS/WebGL motion are inferred from frame differences, not measured.
- The cookie banner appears in several frames. It is not part of the motion design.
- Canvas and WebGL contents are not in `capture.json`. Timings marked "estimated" need a follow-up capture (for example, frame sequences at 100ms steps) before we copy exact values.
