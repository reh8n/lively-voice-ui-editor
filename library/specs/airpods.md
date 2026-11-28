# Motion spec: airpods product page (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/airpods/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- The page is video-driven. `libraries` reports `video: 16`, `webgl: 0`, no GSAP, Lenis, Three or Framer. `hls.js` is loaded. The hero product spin, the iridescent ring and the dark silhouette sections are all pre-rendered video, not CSS or canvas. Those cannot be rebuilt as a technique, so they are not specced below.
- The product spin autoplays. Frames `intro-1000ms`, `scroll-07` and `scroll-19` show a pause button on the sticky video, which points to autoplay with a user pause, not scroll-scrubbing. Scroll-scrubbing is therefore not claimed.
- `animations` holds only 10 entries that were active at capture time. Keyframes for the menu and search panels are in `keyframes` (CSS text) but their durations are not recorded.
- The sampled PNGs never show the mega-menu open or the search panel open. The hover crops (`hover-01` to `hover-04`) are only 40 to 70 px wide. Effects 1 and 2 are therefore data-backed, not frame-verified.
- Scroll frames are sampled every 0.7 viewport. No `animation-timeline`, `view-timeline` or `scroll-timeline` data exists, so no scroll-linked effect is confirmed.

---

## Effect 1: Direction-aware flyout panel swap

**Name:** Direction-aware panel swap with height morph
**Category:** menu / hover transition

**What you see:** Hovering between top-level menu items swaps the open panel. The outgoing panel slides away from the cursor's direction and the incoming panel slides in from the same side. A background scrim changes height from the old panel height to the new one, so the container resizes instead of jumping. Hovering the "Store"-type nav items is the trigger; a country banner is also visible at the top in `intro-1000ms`.
- Frame evidence: none of the sampled PNGs shows the open panel. `hover-01-before.png` and `hover-01-after.png` are the "Store" nav crop only (64 x 44 px, no panel visible). Treat as data-backed.

**Trigger:** Pointer enters a top-level nav item (hover), then moves to a sibling item. Direction is "forward" (moving right) or "back" (moving left) relative to the previously open item.

**What moves (from keyframes, exact):**
- Incoming panel, forward: `opacity 0 -> 1`, `translate 8px -> 0` (x). Keyframe `globalnav-flyout-slide-forward-next`.
- Outgoing panel, forward: `opacity 1 -> 0`, `translate 0 -> -8px`. `globalnav-flyout-slide-forward-previous`.
- Incoming panel, back: `opacity 0 -> 1`, `translate -8px -> 0`. `globalnav-flyout-slide-back-next`.
- Outgoing panel, back: `opacity 1 -> 0`, `translate 0 -> 8px`. `globalnav-flyout-slide-back-previous`.
- Scrim: `height: var(--previous-flyout-height) -> var(--next-flyout-height)`. `globalnav-scrim-height-change`.
- Chevron on the trigger: `opacity 0 -> 1`, `translate -4px -> 0` on hover in (`globalnav-chevron-slide-in-hover`), reversed with `scale 1 -> 0.8` and fade on hover out (`globalnav-chevron-hover-off`).
- Submenu list items (transition data, exact): `li.globalnav-submenu-list-item` and `-elevated` use `opacity, transform` with `ease`. The durations form a ladder: 0.24s (26 uses), 0.22s, 0.20s, 0.18s, 0.16s, 0.14s. Each later item in the list gets a shorter duration. Links fade colour over `0.32s cubic-bezier(0.4, 0, 0.6, 1)`.

**Timing:**
- Keyframe durations for the panel swap: not captured, so estimated at 240 to 320 ms.
- Scrim height duration: not captured, estimated at 240 to 320 ms, matching the panel.
- Submenu item durations: exact, 0.14 to 0.24 s, ladder-shaped.
- Easing: `cubic-bezier(0.4, 0, 0.6, 1)` for colour and scrim (exact), `ease` for item opacity and transform (exact).

**Technique:**
- Plain CSS keyframes for the panel slide and fade (direction chosen with a class, e.g. `--forward` or `--back`, set by JS).
- The scrim height is driven by two CSS custom properties, `--previous-flyout-height` and `--next-flyout-height`. JS measures both panels and writes them before the swap. The keyframe then animates `height` between them.
- Item stagger is expressed as shorter durations per item, not as `animation-delay`. Equivalent: set `transition-delay` by index for a clean stagger.

**Settings worth exposing:**
- Slide distance (8px in capture). Default 8px.
- Panel duration (estimated 280ms). Range 160 to 400ms.
- Stagger step for items (capture implies about 20ms per item). Range 0 to 60ms.
- Direction-aware on/off. When off, the panel only fades.

**Vibe tags:** premium, minimal, calm

**Voice phrases:** "make the menu panels slide when I switch between tabs", "the dropdown should slide in from the direction I'm moving", "animate the mega menu height so it doesn't jump", "direction-aware tab swap"

**Build difficulty:** medium (small JS to read hover direction and measure heights, plus CSS keyframes)

---

## Effect 2: Staggered dropdown result entry

**Name:** Staggered list entry with a short drop
**Category:** load-in / list stagger

**What you see:** When the search results open, the results header and each result row enter one after another, each sliding down a few pixels while fading in. The whole list reads as a cascade rather than a block appearing at once.
- Frame evidence: none of the sampled PNGs shows the search results open. The animations are data-backed from `animations` (captured while active).
- Note: this is a fade plus a 4px drop, which is close to a plain fade. It is included only for the exact stagger timing. Drop it if the set is already full.

**Trigger:** Search field opens or the results list is shown (`globalnav-searchresults-header`, `globalnav-searchresults-list-item`).

**What moves (exact, from `animations`):**
- Results header (`h2.globalnav-searchresults-header`): `opacity 0 -> 1`, `translateY -4px -> 0`, delay 200 ms, duration 320 ms.
- Result rows (`li.globalnav-searchresults-list-item`, 5 rows): same keyframes, delays 220, 240, 260, 280, 300 ms. Duration 320 ms each.
- Keyframe name: `globalnav-search-fade-and-slide`. Keyframe easing `cubic-bezier(0.4, 0, 0.6, 1)`. Animation-level easing `linear`.
- Companion keyframes (not active in this capture): `globalnav-search-fade-and-slide-to-close` (same values), `globalnav-search-slide-top-to-bottom` and `-bottom-to-top` (translate by the suggested-links height), `globalnav-search-input-intro` and `-outro`.

**Timing:**
- Header delay: 200 ms (exact). Row stagger: 20 ms per row (exact). Duration: 320 ms (exact).
- Easing: `cubic-bezier(0.4, 0, 0.6, 1)` (exact).

**Technique:**
- CSS keyframes with `animation-delay` set per row index. Rows are `animation-fill-mode: both` so they start hidden.
- Stagger delay is `200ms + index * 20ms` for rows, and the header uses the same keyframes with a 200 ms base delay.
- No JS needed beyond toggling the class that starts the animation.

**Settings worth exposing:**
- Stagger step (20 ms in capture). Range 0 to 60 ms.
- Drop distance (4 px). Range 0 to 16 px.
- Base delay (200 ms). Range 0 to 500 ms.
- Duration (320 ms). Range 160 to 500 ms.

**Vibe tags:** minimal, calm, premium

**Voice phrases:** "stagger the search results in", "make the list items cascade when they appear", "fade and drop each row in one after another", "staggered list reveal"

**Build difficulty:** easy (CSS only)

---

## Notes on what is not specced

- Hero product spin, iridescent ring and dark silhouette transitions: video-driven (see caveats). Not rebuildable as a technique without the source assets.
- Country banner dropping in at the top (`intro-0ms` to `intro-1000ms`): a plain slide-down that pushes the page content down about 70 px. Generic.
- Price pill (`$249`) appearing next to the Buy button between `intro-0ms` and `intro-1000ms`: the pill widens and the price shows. No transition is recorded for it, so timing is unknown.
- Colour-only link hovers and button background changes: plain, skipped.
