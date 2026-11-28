# Motion spec: framer.com (hero prompt card)

Source capture: `/Users/rehan/Projects/Lively/library/captures/framer/` (capture.json + frames).
Purpose: motion pattern and technique only. No code, copy, logos or imagery are reused.

## What the capture says about the site's motion stack

- `libraries`: `framerMotion: true`, `video: 6`, `webgl: 0`, `three: false`. No GSAP, ScrollTrigger, Lenis or Lottie.
- `animations` (getAnimations) has 4 entries:
  - `shimmer-…` on the hero text: background-position 200% → -100%, 5s linear, infinite. Already in the set (shimmer text), skipped.
  - Three opacity fades on containers: `framer-tgz4ad-container` and `framer-2ycu6x-container` at 400ms, `framer-cb9ku1-container` at 1000ms. All start at 0.001 and rise with an ease-out curve. The 1000ms one reaches 0.27 at 11% of its duration, so the first 100 ms move fast.
- `transitions`: one entry, `#__framer-flap` `all 0.3s ease-in-out`. Element not seen in any frame.
- `keyframes` also contain `__framer-blink-input` (caret, opacity 0 → 1) and `__framer-editorbar-spinner-spin`.
- `hovers` is **empty**: no hover state was captured, so no hover claims are made for this site.
- Frame notes:
  - `intro-0ms.png`, `intro-400ms.png` and `intro-1000ms.png` are byte-identical.
  - Most of the page below the hero (ImageWheel, the particle ring, the editor, the CMS and community feeds) is **embedded demo video** (`video: 6`). That motion is part of the video, not the site's code, so it is not specced.

---

## 1. Typed prompt hero reveal (scale-up with glow, then typing)

**Category:** load-in / text (prompt typing with caret)

**What you see:** The hero shows a large glowing blue rounded input card, labelled "New Chat" above a prompt field. At first the field says "Ask Framer…" in a dim placeholder. Over the next few seconds the card grows slightly and its blue glow gets brighter. Then the prompt text starts to type ("Create a |") with a blinking caret, and the card stays lit.
- Frames: `framer/intro-0ms.png` and `framer/intro-400ms.png` (identical: card at rest, placeholder "Ask Framer…"), `framer/intro-2000ms.png` (card slightly larger and brighter, still "Ask Framer…"), `framer/intro-3500ms.png` (card larger again, glow stronger, prompt reads "Create a |" with the caret, and the cookie banner is visible).
- The card's bounding box grows from about x 498–942 at rest to about x 455–985 at 3.5 s, so the scale-up is roughly 5–7%, with the top edge moving up slightly.

**Trigger:** Page load. Nothing in the capture shows a scroll or pointer trigger.

**What moves:**
- Card: `scale` about 0.95 → 1.06 (estimated from bounding boxes), small upward shift.
- Glow: outer blue radial glow and inner rim light brighten (opacity and blur, estimated).
- Prompt text: placeholder "Ask Framer…" is replaced by typed characters; caret uses `__framer-blink-input` (opacity 0 ↔ 1).
- Container fades: the opacity animations above control when each layer appears (400ms and 1000ms, ease-out).

**Timing:**
- Container fades: **exact** from `animations` (400ms and 1000ms, 12 keyframe samples each).
- Card scale and glow: **estimated**. The frame change is visible between 400 ms and 2000 ms, and again between 2000 ms and 3500 ms, so the card motion is probably spread over about 3 s.
- Typing speed: **estimated** from frames. "Create a" is typed by 3.5 s, so roughly 60–90 ms per character after an initial pause.
- Caret blink: keyframe `__framer-blink-input` (opacity 0 → 1). Period not captured. Assume about 1 s, alternating.

**Technique:**
- Layers and glow: CSS on transform and opacity, with `box-shadow` or a blurred pseudo-element for the glow. The site likely uses framer-motion (`framerMotion: true`) for the entrance, which means the scale and fade are driven by JS spring or tween.
- Typing: a small JS loop that appends characters on a timer, with a CSS caret (`@keyframes` blink). Stop the loop when the user focuses the field.
- Keep the placeholder and the typed text in the same element, so the layout does not shift.

**Settings worth exposing:**
- Load delay before the card grows (ms)
- Scale start and end values
- Glow intensity and colour
- Prompt text (array, to loop through several prompts)
- Typing speed (ms per character) and pause between prompts
- Caret style (block, bar, or underline) and blink rate
- Trigger: on load, on enter, or on focus
- `prefers-reduced-motion`: show the final text with no typing

**Vibe tags:** techy, premium, bold, playful

**Voice phrases:**
- "make the prompt box type out a sentence when the page loads"
- "add a typing effect to the hero input with a glowing card"
- "scale the input card up and type in a prompt"
- "make the hero look like the AI is typing for me"

**Build difficulty:** medium (CSS for scale and glow, plus a small typewriter script).

---

## Effects checked and skipped

- **Shimmer text** (`shimmer-…`, background-position sweep, 5s infinite). Already in the set.
- **Blue rim light on the hero card** (glowing top edge that moves across the card). Looks like the orbiting border light already in the set. Not specced separately.
- **Scattered tilted image cards** ("ImageWheel" in the hero, `framer/scroll-00.png` and `framer/scroll-01.png`). Labelled as a Framer component, but it is inside the demo video (`video: 6`) and no live code was captured. The 300 ms and 700 ms frames show different positions inside the same video. **Not specced.** Worth a live check (in the browser, with the video paused) if you want a card-cluster effect.
- **Particle ring** (glowing dots in an ellipse, `framer/scroll-01-300ms.png`). Inside the demo video. Not specced.
- **Image fan on a community post** (`framer/scroll-08.png`). Inside the demo video. Not specced.
- **Logo grid and card grids** (`framer/scroll-03.png`, `framer/scroll-12.png`, `framer/scroll-13.png`). Static tiles, no motion captured.
- **Hover states**: none captured (`hovers` is empty), so no hover effect is specced.
- **Cookie banner**: not a motion effect, not specced.

**Summary:** Framer has one distinctive, reusable effect on its own UI (the typed prompt hero reveal). Most of the visible motion on the page is demo video, which is not extractable.
