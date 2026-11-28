# Motion spec: cursor.com (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/cursor/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- `animations` lists 38 entries. Most are repeats of three infinite loops (`mobileWorking*`, 3100 ms) and one `shimmer` (1600 ms, already covered by shimmer text). The rest are one-shot mounts and sheet slides.
- The agent-cursor path (`baby-grok-bot-portal-agent-cursor`) exists in `keyframes`, but it is not in the running `animations` list at capture time. Its duration and trigger are unknown; marked "estimated".
- The highlight boxes with labels (for example "IntroParagraph · p", "Tagline · span") are not CSS animations in the capture. They are most likely JS-positioned overlays. Technique is inferred from the frames.
- `libraries`: no GSAP, Lenis, Three, Framer or Lottie. `video: 1`. Everything else is plain CSS and DOM updates.
- Scroll frames are sampled every 0.7 viewport. No scroll-linked data was recorded. Scroll frames show static cards, so there is no scroll effect worth carrying forward.
- `transitions` (149 entries) are colour, opacity and 0.12 to 0.2 s state changes on nav, rows and buttons. Skipped as plain.

Skipped because they match existing effects or are plain: `shimmer` on text, the `gallery-marquee-item-slide-up` gallery entry, `sheet-slide-up` (250 ms sheet, plain translate), `barGrow` and `tilePopIn` (plain scale and translate), and row hovers (`hover-01` to `hover-05`, a background colour change of 0.15 s).

---

## Component 1: Simulated agent cursor tour (highlight chases elements)

**Name:** Simulated agent tour
**Category:** load-in / text (demo choreography)

**What you see:** A mock product window on the hero. A labelled highlight box (for example `IntroParagraph · p`, then `Tagline · span`) jumps from one piece of page content to the next, as if an agent were reading the page. The label chip reports the element tag. In the same window, the agent log fills in line by line.
- `intro-0ms.png`: no highlight. The page text is static.
- `intro-400ms.png` and `intro-1000ms.png`: a blue-grey outline and label chip (`IntroParagraph · p`) sit on the first paragraph. The log shows "Read about-acme.md" and "Reading brand-guidelines.pdf".
- `intro-2000ms.png`: the paragraph highlight is gone. The log has advanced ("Read brand-guidelines.pdf", "Planning next moves"), and a cookie banner has appeared (ignored here).
- `intro-3500ms.png`: highlight is now on the short tagline ("Tagline · span", "We have much to learn, try, and build."). The log shows a thought timer, two file edits with +/- counts, and a summary line.
- Frame evidence: intro-400ms, intro-1000ms, intro-2000ms, intro-3500ms. The highlight hops between the paragraph and the tagline; the exact target order is inferred from these four frames only.

**Trigger:** Page load, then runs once through the sequence (no loop seen in 3.5 s of frames). Not reactive to pointer input.

**What moves:**
- An absolutely positioned highlight rectangle: `top`, `left`, `width`, `height`, and `opacity` 0 to 1. It moves between target elements.
- An agent cursor element in the same layer: `top` and `left` from keyframes (`baby-grok-bot-portal-agent-cursor`). Path (percent of the stage):
  - 0%: opacity 0, top 12%, left 34%
  - 8%: opacity 1
  - 20%: top 24%, left 52%
  - 36%: top 36%, left 38%
  - 52%: top 48%, left 58%
  - 68%: top 60%, left 42%
  - 84%: top 72%, left 54%
  - 100%: opacity 1, top 78%, left 38%
- The label chip text (element tag) changes with the target.
- Log lines in the mock agent panel: `baby-grok-bot-row-enter` (`opacity 0 -> 1`, `translate(-10px) -> 0`) for each new row.

**Timing:**
- Agent cursor path: keyframe offsets are in percent of its own duration. Duration not captured. Estimated 4 to 6 s for the full path. Opacity ramps in over the first 8 percent (about 0.3 to 0.5 s).
- Highlight hop between elements: estimated 300 to 450 ms per hop, `cubic-bezier(0.22, 1, 0.36, 1)` (the easing used by the other mount keyframes in the capture).
- Log row enter: not captured as a duration. The row-enter keyframe has no duration in the capture; estimated 200 to 300 ms, `cubic-bezier(0.22, 1, 0.36, 1)`.
- Iterations: one run (estimated).

**Technique:** Plain DOM. The stage is a `position: relative` container. Target elements are measured with `getBoundingClientRect()` (small JS), and the highlight rectangle is positioned with `transform: translate()` and `width` and `height` transitions. The agent cursor uses the percentage keyframes above with `animation-timing-function` per segment. The log is a list whose rows enter with a short slide-and-fade, staggered by a timer.

**Settings worth exposing:**
- Target list (which elements the tour visits, in order), or auto-pick headings and paragraphs
- Hop duration and hop easing
- Show or hide the label chip, and its tag-name text
- Cursor path (preset path, or random points within the stage)
- Loop or run once
- Start on load, or start when in view

**Vibe tags:** techy, premium, playful

**Voice phrases:**
- "make an agent cursor walk over the page"
- "highlight each paragraph in turn with a label"
- "add an inspector-style highlight that jumps between elements"
- "show a demo where an AI reads the page"

**Build difficulty:** medium (small JS to measure targets and drive the highlight; CSS for the cursor path and log rows).

---

## Component 2: Pulsing dot-cross working indicator

**Name:** Pulsing dot-cross loader
**Category:** background / load (ambient status)

**What you see:** A small plus-shaped cluster of five dots (top, right, bottom, left, center) that pulses in a staggered sequence. It is used in the agent lists to mark an item as "Working". In the capture, the vertical and horizontal arms take turns brightening, and the centre dot has the strongest peak.
- `scroll-10.png`: the left-hand rows labelled "Working · cursor/mobile", "Working · cursor/api", etc. each show a small dot glyph in a cross-like cluster.
- Frame evidence: scroll-10 only. The glyph is small, so the exact per-dot brightness is inferred from the keyframes, not read off the frame. The intro "In progress" rows use a different spinner glyph and are not counted as this component.

**Trigger:** Always on while the item is in a working state. Infinite loop from mount.

**What moves:** `opacity` on five dot spans, each with its own keyframe track. The three animation names are `mobileWorkingVerticalOpacity` (top and bottom dots), `mobileWorkingHorizontalOpacity` (left and right dots) and `mobileWorkingCenterOpacity` (centre dot).
- Vertical arms: opacity 0.72 at 0%, 0.28 at 20%, 0.72 at 40%, 0.28 at 60%, then continuing (the capture only holds the first 60 percent).
- Horizontal arms: 0.72 at 0%, 0.28 at 20%, 0.28 at 40%, 0.28 at 60%, and continuing. So the horizontal arms are out of phase with the vertical arms.
- Centre: 0.18 at 0%, 0.64 at 20%, 0.18 at 40% and 60%, and continuing.

**Timing:**
- Duration: 3100 ms per cycle (exact).
- Iterations: infinite (exact).
- Easing: `linear` for the animation, `ease-in-out` per keyframe (exact).
- Keyframe offsets: 0, 20, 40, 60 percent recorded. Remaining offsets (80 to 100 percent) are not captured; they most likely return to the 0 percent values (estimated).
- Phase offset between arms: encoded in the keyframes, not as `animation-delay` (exact: all delays 0).

**Technique:** Pure CSS. Five `<span>` dots absolutely positioned in a cross. Each dot has one `@keyframes` on `opacity` with a 3100 ms cycle, so the phase difference is in the keyframe values, not in delays. This keeps the pattern in sync with no JS.

**Settings worth exposing:**
- Cycle duration (default 3.1 s)
- Dot size and gap, and the cross or single-dot shape
- Colour (dots inherit `currentColor`)
- Peak and trough opacity per arm (the defaults are 0.72 and 0.28; centre 0.64 and 0.18)
- Show or hide the centre dot
- Active or idle state (switch the loop off when done)

**Vibe tags:** minimal, techy, calm

**Voice phrases:**
- "add a working spinner made of dots"
- "make a pulsing dot cross for the loading state"
- "a subtle pulse for agent in progress"
- "dot-matrix plus loader, looping"

**Build difficulty:** easy (CSS).

---

## Not carried forward

- Typing dots (`baby-grok-bot-typing-dot`, three dots, opacity 0.25 with a 0.7 peak at 25 percent). Plausible, but no duration was captured and it is close to the standard three-dot typing indicator. Skip unless needed.
- Pending card enter (`baby-grok-bot-pending-in`, translate 8 px and scale 0.97 to 1). Plain.
- Receipt check (`baby-grok-bot-receipt-check`, scale 0.4 to 1 with fade). Plain pop; no timing.
