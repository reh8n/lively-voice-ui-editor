# Motion spec: raycast.com (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/raycast/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- `animations` lists 29 entries. Three groups matter here: the announcement pill loop (2 entries), the staggered card reveal (17 entries), and the hero text fade-up (2 entries). The rest are cursor blinks, a progress bar, and small loops.
- `keyframes` holds the `@keyframes` rules but not the `@property` rules. The announcement loop animates `--x` and `--r2`, which only interpolate if they are registered. The registration is inferred, not captured.
- The hero light-streak background is not in `animations` or `keyframes`. It is most likely WebGL (`libraries.three: true`, `webgl: 1`), so its motion is read from frames only and marked estimated.
- The capture does not record animation triggers (on load, on scroll into view, on hover). Triggers below are marked estimated where they are inferred.
- The intro sequence was captured in a scrolled state by 3500 ms (the hero content has moved up about 630 px in that frame), so intro timings are approximate for the background.
- No frame catches a card mid-rise. Card timing comes from the data only.

---

## Component 1: Stepped rotating glow border

**Name:** Stepped rotating glow border (announcement pill)
**Category:** background (ambient loop on a border)

**What you see:** A small pill-shaped announcement button with a thin bright highlight that travels around its edge. The highlight does not glide. It rotates in two bursts, holds still, then rotates again, with a short sideways slide of the highlight's position during each burst.
- Frame evidence: `intro-3500ms.png` shows the pill at the top of the lower hero with a red highlight along its bottom edge. Only one frame catches it, so the exact highlight shape is estimated from the keyframes.

**Trigger:** Always on, loops from page load (estimated). The element also has an `all 0.2s ease` transition, so a hover state may exist; it was not captured.

**What moves:**
- Element: `div.ezSJPa_announcementOuter.ezSJPa_animate` (the pill's outer wrapper).
- Custom property `--r2` (angle): 0deg → 180deg → 360deg. This is the rotation of the edge highlight.
- Custom property `--x` (length): 20px → 206px → 20px. This is the highlight's position along the edge.

**Keyframes (exact, from capture.json):**

| Offset | `--r2` | `--x` |
|---|---|---|
| 0% | 0deg | 20px |
| 32.8% | 0deg | 206px |
| 50% | 180deg | 206px |
| 82.8% | 180deg | 20px |
| 100% | 360deg | 20px |

So each 3 s cycle has four phases:
1. 0 to 984 ms: hold at rest.
2. 984 to 1500 ms: `--x` slides 20 → 206 and the highlight rotates 0 → 180 (both linear).
3. 1500 to 2484 ms: hold at 180deg, and `--x` slides back 206 → 20.
4. 2484 to 3000 ms: rotate 180 → 360 with `--x` held at 20.

**Timing:**
- Duration: 3000 ms (exact).
- Iterations: infinite (exact; recorded as `null` in JSON).
- Delay: -640 ms (exact). The loop starts 640 ms into its cycle, so it is never in sync with page load.
- Easing: `linear` between keyframes (exact). The stepped feel comes from the holds, not from easing.

**Technique:** CSS `@keyframes` on two registered custom properties (`@property --r2`, `@property --x`, inferred). The pill's border is drawn from those properties, most likely a conic or angle gradient that rotates with `--r2`, with a bright stop positioned by `--x`. Because the animation runs on custom properties, the browser repaints only the background and does not change layout. Without `@property` registration the two values would jump rather than interpolate, so registration is required for the look.

**Settings worth exposing:**
- Cycle length (default 3 s; the `--lv-fx-speed` variable scales it)
- Hold length (currently about one third of the cycle at each rest point)
- Highlight width and brightness (`--lv-fx-strength`)
- Highlight colour (`--lv-fx-color`, default the accent)
- Number of rotation steps (1 = one spin per cycle, 2 = the current two-step pattern)
- Sweep distance along the edge (the 20 → 206 range, scaled to the element's width)

**Vibe tags:** techy, premium, precise, calm

**Voice phrases:**
- "add a glowing border that spins in steps"
- "make the button border rotate with a light"
- "stepped gradient border on this pill"
- "animated edge highlight that pauses between turns"

---

## Component 2: Grainy light-streak field (hero background)

**Name:** Grainy light-streak field
**Category:** background (ambient, drifting)

**What you see:** Diagonal bands of red and dark blue, about 45 degrees, sweep across the dark hero behind the headline. The bands have grainy, dithered edges and soft falloff, so they look like film light rather than a flat gradient. The same streak motif returns in lower sections (for example behind the community block).
- Frame evidence:
  - `intro-400ms.png`: faint hairline streaks near the centre, almost invisible.
  - `intro-1000ms.png`: a single red-blue beam crosses the headline.
  - `intro-2000ms.png`: several wide bands fill the hero.
  - `intro-3500ms.png`: the bands are at the top and behind the buttons after scrolling.
  - `scroll-15.png`: the same streak motif appears behind the community section.

**Trigger:** Ambient, starts at load. The bands ramp from faint to full over roughly the first 2 s (estimated from frames).

**What moves:**
- Band position and angle drift slowly (direction estimated from frame order).
- Band intensity ramps up on load.
- Edge grain shimmers (estimated).
- Element: a full-hero WebGL canvas, most likely (not confirmed; three.js and one WebGL context were detected on the page).

**Timing:**
- Ramp-in: about 1.5 to 2 s (estimated).
- Drift: slow, a few seconds per visible shift (estimated).
- Easing: not recorded.

**Technique:** WebGL (`libraries.three: true`, `webgl: 1`). The shader is not in the capture, so the exact method is unknown. The grain pattern suggests noise or dither in the fragment shader. Treat as estimated.

**Lighter build for Lively (our own, no copying):** a layered `repeating-linear-gradient` at 45 degrees on a `::before` layer, with `filter: blur()` for softness, an SVG `feTurbulence` grain overlay, and `background-position` animated for drift. This needs no WebGL. Note that `filter: blur()` on a large layer is costly, so keep the layer small or put it on a `will-change: transform` element.

**Settings worth exposing:**
- Angle (default 45 degrees)
- Band count and width
- Two colours (default red and blue) via `--lv-fx-color` plus one secondary variable
- Softness (blur radius) and grain amount
- Drift speed (`--lv-fx-speed`)
- Intensity (`--lv-fx-strength`)

**Vibe tags:** bold, cinematic, techy, premium

**Voice phrases:**
- "add a diagonal light streak behind the hero"
- "grainy red and blue light beams in the background"
- "make the background sweep with light bands"
- "film-grain light streaks, slow drift"

---

## Component 3: Staggered rise-in cards

**Name:** Staggered rise-in cards
**Category:** load-in (scroll-triggered reveal; trigger estimated)

**What you see:** A row of feature cards rises into place one after another. Each card starts lower, slightly offset to the right and slightly smaller, and fades in as it settles. The stagger is even, so the reveal reads as a cascade.
- Frame evidence: `scroll-05.png` and `scroll-06.png` show the extension cards at rest. No frame catches a card mid-rise, so the motion is from the data only.

**Trigger:** Estimated: when the card row enters the viewport. The capture records the animations but not what started them. Each card has its own `animation-delay`, so one trigger starts all of them together.

**What moves:**
- Element: `div._3Yq4tG_extensionCardWrapper` (17 instances in the capture, one per card).
- `opacity`: 0 → 1.
- `transform`: `translateY(50px) translate(10px) scale(0.98)` → `translate(0px) scale(1)`.

**Timing (exact, from capture.json):**
- Duration: 700 ms per card.
- Easing: `cubic-bezier(0.215, 0.61, 0.355, 1)` (ease-out cubic). Both keyframes use the same curve.
- Delay: starts at 100 ms and steps by 80 ms per card (100, 180, 260, 340 … 1380 ms across 17 cards).
- Iterations: 1.
- Fill mode and direction: not recorded.

Note that the same keyframes also appear under a second name (`opOpAa_slideIn`) on another component, so this is a shared rise-in utility.

**Technique:** CSS `@keyframes` with `animation-delay` set per card (the stagger is the delay step, not JS). Only `opacity` and `transform` are animated, so it stays on the compositor. For a scroll-triggered version, use an IntersectionObserver that adds a class, or CSS `animation-timeline: view()` with a fallback.

**Settings worth exposing:**
- Rise distance (default 50px), plus horizontal drift (default 10px)
- Starting scale (default 0.98)
- Duration (default 700 ms, scaled by `--lv-fx-speed`)
- Stagger step (default 80 ms)
- Easing preset (default ease-out cubic)
- Trigger: on load, or when in view

**Vibe tags:** calm, premium, minimal

**Voice phrases:**
- "make the cards slide up one after another"
- "staggered fade and rise for this grid"
- "cards reveal in a cascade as I scroll"
- "soft rise-in with a small diagonal drift"

---

## Other motion seen (not picked)

- **Hero headline and subhead fade-up** (`H3BVAa_fade-in-up`): 1000 ms, `ease`, 20px rise, delays 0 and 1000 ms. A plain fade-up, so skipped.
- **Nav link hover** (`qZd0pW_navLink`): colour change only. Skipped.
- **Download button hover** (hover-07, hover-08): background, box-shadow and colour change with a faint white glow (`rgba(255,255,255,0.19) 14px`). Subtle; transform stays `none`. Skipped.
- **Keycap gradient transition** (`h8MSgW_key`): transitions `--key-bg-start-color` and `--key-bg-end-color` over 0.4 s with `cubic-bezier(0.23, 1, 0.32, 1)`, using registered colour properties. Distinctive, but the trigger was not captured and no frame confirms it. Good candidate for a second pass.
- **Dock icon bounce and orange glow** (`IlL0Oq_bounceDockAppIcon`, `IlL0Oq_glow`): a 10px hop and an inset glow pulse. Tied to one product panel. Skipped.
- **Text shimmer** (`m8tKeW_shimmer`): `background-position` sweep from 100% to -100% over 80% of its cycle. Standard technique; skipped here.

---

## Vibe summary

Dark, precise, and cinematic. The site relies on one strong background (the light streaks), one precise ambient loop (the stepped border), and a calm, even reveal (the card stagger). Keep the reusable parts in the component library, and do not copy the WebGL field directly.
