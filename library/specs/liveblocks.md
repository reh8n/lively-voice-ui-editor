# Liveblocks: motion spec

Source capture: `/Users/rehan/Projects/Lively/library/captures/liveblocks/` (viewport 1440x900, page height 9378).
Detected libraries: Three.js and WebGL 2. No GSAP, ScrollTrigger, Lenis or Framer Motion.
Most of the page is plain fades, colour swaps, or effects we already have (shimmer text, blur-rise reveal, edge-fade marquee). Two effects are worth rebuilding.

---

## 1. Presence cursor with name tag

- **Category:** cursor / collaborative UI
- **What you see:**
  - `scroll-00.png`: a thin text caret with a cyan "Alicia" pill above it, sitting inside the headline between "multiplayer" and "apps".
  - `scroll-06.png` and `scroll-07.png`: two arrow cursors next to the fading "Magic happens when humans and AI collaborate." heading. One carries an "AI" pill with a sparkle icon, the other a grey "Human" pill.
  - `scroll-10.png`: two side-by-side demo panels ("Live cursors"), each with a coloured arrow and a name pill ("Pierre" in yellow, "Stacy" in blue).
- **Trigger:** not captured. The frames suggest a looping demo that runs while the section is in view (estimated).
- **What moves:** the arrow and its name pill move together as one unit. The pill sits a fixed offset below and right of the arrow tip. Each user has its own colour. The caret variant keeps its tag pinned above the caret.
- **Timing:** not in `capture.json`. There are no cursor-related entries in `animations` or `transitions`. Estimated: moves of about 1 to 2 s with ease-in-out, and the tag fades in on first appearance.
- **Technique:**
  - One absolutely positioned container per presence user.
  - Arrow as an inline SVG, pill as a sibling `div`.
  - Drive position with `transform: translate3d(x, y, 0)`.
  - Interpolate between waypoints (lerp per frame, or a tween on a scripted path).
  - Colour comes from a palette keyed by user ID.
- **Settings worth exposing:** palette, label text, arrow size, move duration and easing, scripted path vs. random wander, label offset, show/hide on idle.
- **Vibe tags:** techy, playful, minimal
- **Voice phrases:** "presence cursors", "live cursors with name tags", "collaborator cursor", "multiplayer cursor label"
- **Build difficulty:** medium (small JS: per-frame interpolation plus a little state)

## 2. Dot-matrix globe

- **Category:** background / canvas
- **What you see:** `scroll-04.png`, the right half of the "Global edge network" card. A sphere built from a grid of small dots. Dots cluster in continent-like shapes. A soft limb highlight falls along the left edge. Dots are the same colour throughout, with brightness falling toward the rim. The "Persistent shared data" card beside it shows a dashed dot-line connector, which is a related pattern.
- **Trigger:** in view (estimated). Rotation is not captured, and only one static frame exists.
- **What moves:** the dot field rotates around the vertical axis. The rim-to-centre shading is static, or may update with the rotation (estimated).
- **Timing:** not captured. Estimated: a slow rotation, roughly 20 to 40 s per full turn.
- **Technique:**
  - Option A (canvas 2D): precompute lat/long points on a sphere. Mask them with a land bitmap or a noise function. Each frame, rotate, project, and draw small circles with alpha set by depth.
  - Option B (WebGL, which matches the Three.js detection): a Points geometry with a small fragment shader for the rim glow.
- **Settings worth exposing:** dot count, dot radius, rotation speed, tilt, land mask or noise seed, rim glow strength, colour.
- **Vibe tags:** techy, minimal, calm
- **Voice phrases:** "dot globe", "dotted sphere", "rotating dot earth", "halftone globe"
- **Build difficulty:** medium with canvas 2D. Hard if you want the WebGL shading.

---

## Not picked, and why

- **Scroll-linked text brightening** (`scroll-02.png`, `scroll-03.png`: "Unlock the secret sauce" and "In just a few lines of code." go from grey to white). This is a plain colour and opacity change.
- **Hover row dimming** (41 `a.group.-mx-3.flex` opacity transitions at 0.15s). A plain fade.
- **Connection ping** (`animations`: `-TjwLG_connectionPing`, 2 s, scale 3 and opacity 0, linear). A standard pulse ring.
- **Pointer-follow spotlight, unverified.** `transitions` contains a 2000px x 2000px absolute element and a `z-20` element, both with `transform` at 0.1s linear and then 0.5s `cubic-bezier(0.17, 0.93, 0.38, 1)`. That pair looks like a glow that follows the pointer. I could not tie either target to a visible element in the captured frames, so I left it out. Worth a targeted check before adopting.
- **Shimmer masks** (`mask-flare-loop`, `lb-animation-shimmer-text`). We already have shimmer text.
