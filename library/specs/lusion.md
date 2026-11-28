# Motion spec: lusion studio site (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/lusion/` (capture.json + 6 scroll/intro PNGs + 4 hover pairs).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- The capture is almost entirely the loading gate. `intro-0ms` to `intro-3500ms` and `scroll-00` show a black screen with a counter (000 to 098) and a thin progress bar. No page content is visible in any frame. The hero, the WebGL scene and the scroll sections are not in the frames, so no scroll-driven or WebGL effect is specced.
- `libraries` reports `three: true` and `webgl: 3`, so a WebGL scene exists. Its motion is unverified. Re-capture after the loader clears (wait about 6 s, then take scroll frames) before writing a WebGL spec.
- The counter itself is the rolling number counter, which we already have. Skipped.
- Only two CSS animations (`arrow-animation`, `text-animation`) and a few CSS transitions are recorded. The rest is inferred from `transitions` (computed transition values on the hovered elements).
- Hover crops show the before and after states for the CTA and menu buttons. Crops are small (about 150 to 360 px wide), so text-roll travel distance is not visible and is marked estimated.

---

## Effect 1: Duplicate-label roll button

**Name:** Duplicate-label roll button with icon swap
**Category:** hover / button (text + icon)

**What you see:** A pill-shaped CTA. On hover the fill changes colour and the label rolls to a second copy, while the decorative dot shrinks and an arrow slides in. The same system is used on the menu toggle (the label swaps from MENU to CLOSE and the dots rotate to a vertical stack).
- `hover-01-before.png`: dark pill, label "LET'S TALK" with a small dot at the right.
- `hover-01-after.png`: blue pill (`rgb(0, 22, 236)`), white text, the dot is gone and an arrow sits at the left of the label.
- `hover-02-before.png`: grey pill "MENU" with two horizontal dots.
- `hover-02-after.png`: white pill "MENU" with two vertical dots (rotated). The label text in the element is "MENU CLOSE", which confirms two copies.
- `hover-03-before.png` / `hover-03-after.png`: the LABS menu tile. Element text is "LABS LABS", so the roll pair exists in the DOM even though the crop does not show the travel.

**Trigger:** Pointer enters the CTA or menu button.

**What moves (exact, from `transitions`):**
- Button fill and text colour: `color, background-color`, `0.4s ease`. Background goes from dark to `rgb(0, 22, 236)`, text to white.
- Label (`#header-right-talk-btn-text`): `transform`, `0.3s cubic-bezier(0.4, 0, 0.1, 1)`. The label slides out and the duplicate slides in.
- Arrow (`#header-right-talk-btn-arrow`): `transform`, `0.3s`, same easing. Arrow enters from the left.
- Dot (`#header-right-talk-btn-dots`): `transform`, `0.1s`, same easing. Dot exits fast, so the arrow and label move after it.
- Menu label (`#header-right-menu-btn-text` and `-text-close`): `transform`, `0.3s`, same easing. One label goes up while the other comes in.
- Menu dots (`#header-right-menu-btn-dots`): `transform`, `0.4s`. Dot colour `0.4s ease`.
- Menu links (`span.header-menu-link-text` and `-clone`): `color, transform`, `0.4s` each, `cubic-bezier(0.4, 0, 0.6, 1)`. The arrow SVG (`svg.header-menu-link-svg`) uses `transform` `0.2s`, so the arrow leads the label by 0.2 s.
- Home CTAs (`#home-reel-cta-text`, `#home-featured-cta-text`): `color, transform`, `0.5s` and `0.4s`, `cubic-bezier(0.35, 0, 0, 1)`. Dot `background, transform` `0.5s / 0.4s`. Arrow `transform` `0.4s cubic-bezier(0.4, 0, 0, 1)`.

**Timing:**
- Fill colour: 0.4 s (exact). Label and arrow: 0.3 s (exact). Dot: 0.1 s (exact). Menu links: label 0.4 s, arrow 0.2 s (exact).
- Roll distance: estimated at one line height (roughly 100% of the label line box). Not captured.
- Easing: `cubic-bezier(0.4, 0, 0.1, 1)` for the roll (exact).

**Technique:**
- Each label is two stacked copies inside an `overflow: hidden` wrapper. The hover state moves the wrapper's inner track by `translateY(-100%)`, so the copy in view changes.
- The dot is a separate element with a shorter transition so it leaves before the roll starts.
- Icon swap: the arrow sits at `translateX` off to the side and slides in on hover.
- Colour change on the outer element with `transition: background-color 0.4s ease, color 0.4s ease`.

**Settings worth exposing:**
- Roll duration (0.3 s in capture). Range 0.15 to 0.6 s.
- Roll direction (up in capture; also allow down or left).
- Stagger between label and arrow (capture: arrow leads label by 0.1 s on menu links). Range 0 to 0.2 s.
- Fill colour on hover. The dark-to-blue pair is the capture; expose as a token.
- Icon for the swap (dot, arrow, plus, chevron).

**Vibe tags:** bold, minimal, premium

**Voice phrases:** "make the button label roll up on hover", "swap the dot for an arrow when hovering the CTA", "text roll button with an icon", "duplicate the label and slide it on hover"

**Build difficulty:** easy (CSS only)

---

## Effect 2: Stepped drop-and-reset cue

**Name:** Stepped drop-and-reset cue (layered loop)
**Category:** ambient loop / scroll cue

**What you see:** At the bottom of the page, a small arrow and a line of text move down a short distance, hold, then jump back up and repeat. The arrow and the text move by different amounts and start at slightly different times, so the two read as separate layers.
- Frame evidence: none. The end-of-page cue is not in any sampled frame (loader only). Data-backed from `animations`.

**Trigger:** Always on. Loops from page load. Not hover or scroll dependent.

**What moves (exact, from `animations` and `keyframes`):**
- Arrow (`div.end-bottom-arrow`): `translate3d(0, 0, 0)` at 0%, `translate3d(0, 15.84px, 0)` at 33%, held to 100%. Per-keyframe easing `cubic-bezier(0.1, 0, 0.1, 1)`. Two instances, with delays 0 ms and 300 ms.
- Text (`#end-bottom-text`): `translate3d(0, 0, 0)` at 0%, `translate3d(0, 17.82px, 0)` at 33%, held to 100%. One instance with delay 200 ms.
- Keyframe names: `arrow-animation` (`0%: translateZ(0)`, `33%: translate3d(0, 1em, 0)`, `100%: translate3d(0, 1em, 0)`), `text-animation` (`33%: translate3d(0, 1.5em, 0)`).
- Arrow `1em` = 15.84 px. Text `1.5em` = 17.82 px, so the text's font size is 11.88 px. Different sizes give different travel.

**Timing (exact):**
- Duration: 3000 ms per cycle, `iterations: infinite`, animation-level easing `linear`.
- Move phase: 0 to 33% of the cycle (about 1000 ms), eased by `cubic-bezier(0.1, 0, 0.1, 1)`.
- Hold phase: 33% to 100% (about 2000 ms), no movement.
- Reset: the cycle ends at the held position and returns to 0 at the start of the next iteration. The reset is a hard jump, not a tween. This is part of the look.
- Delays: arrow 0 ms and 300 ms, text 200 ms (exact).

**Technique:**
- Two CSS `@keyframes` on the arrow and text. The 33% hold is done by repeating the final keyframe at 100%.
- Per-keyframe easing carries the ease-out, while `animation-timing-function: linear` keeps the cycle clock steady.
- Use `em` units for travel so the drop scales with font size, as in the capture.

**Settings worth exposing:**
- Drop distance (1em for arrow, 1.5em for text in capture). Range 0 to 3em.
- Cycle length (3000 ms). Range 1000 to 6000 ms.
- Hold share (67% of the cycle in capture). Range 30 to 90%.
- Reset mode: hard jump (capture) or eased return. Eased return needs a second keyframe ramp.
- Layer delay between arrow and text (200 to 300 ms in capture).

**Vibe tags:** playful, minimal, calm

**Voice phrases:** "make the scroll arrow drop and reset", "stepped bounce on the down arrow", "a looping cue that drops then jumps back", "layered arrow and label with different delays"

**Build difficulty:** easy (CSS only)

---

## Not specced

- Loading gate (black screen, progress bar, counter 000 to 098): the counter is the rolling number counter, which we already have, so skipped. The bar fill is a left-to-right width tween in the frames (bar about 210 x 42 px on screen). Its CSS is not in the capture, so the mechanism is inferred.
- Announcement ribbon drop (`ribbon-drop`, `translateY(-100%) -> 0`, with background and text colour tweens): generic slide-down, skipped.
- Hover card tilt on the LABS tile (`hover-03`): the computed transform after hover is a rotation of about 3.5 degrees with a 124 px vertical offset on the element. The crop shows only a slight shift and sheen, so it is too unclear to spec. Revisit after a clearer capture.
- Card shadows on hover (`OUR APPROACH`, `SEE ALL PROJECTS`): plain elevation, skipped.
- WebGL scene: not visible in any frame. See caveats.
