# Motion spec: supabase.com (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/supabase/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- Libraries detected: none (no GSAP, ScrollTrigger, Lenis, Three, Framer Motion, Lottie). The site is Next.js with Tailwind-style classes and Radix ids. Everything is plain CSS or small per-element updates.
- The intro frames (`intro-0ms` to `intro-3500ms`) are pixel-identical (same 129,827-byte file). Nothing visible moves at load, so no load-in effect is specced.
- `scroll-01.png`, `scroll-01-300ms.png` and `scroll-01-700ms.png` are also identical. Scroll-step motion was not caught.
- `animations` holds only 15 entries: a 300 ms `fadeIn` on a nav group (delay 300 ms), a 35 s `marquee` track and a 30 s `marquee-reverse` track (both out of scope, edge-fade marquee already exists), and three pulsing dots.
- `transitions` (150 entries, 30 unique targets) confirms the rest of the motion vocabulary: 0.15 to 0.3 s colour/opacity changes with `cubic-bezier(0.22, 1, 0.36, 1)` or `cubic-bezier(0.4, 0, 0.2, 1)`. These are plain and not specced.
- `keyframes` is empty. No `@keyframes` text was captured.
- Hover pairs (`hover-00` to `hover-09`) show colour and background changes only. The CTA "Start your project" (`hover-08`) and nav links (`hover-02`) show no visible shape or position change.
- Fine detail for the testimonial wall and the globe is not captured. Their triggers and timing are inferred from frames and marked "estimated".

---

## Component 1: Depth-blur testimonial wall

**Name:** Depth-blur scroll wall
**Category:** scroll (content reveal and depth)

**What you see:** A "Join the community" section with social-post cards laid out in five columns. Each column starts at a different height, so the tops and bottoms are staggered.
- Cards near the top and bottom edge of the viewport are faded and blurred, and their text is hard to read. Cards in the centre are sharp.
- Frame evidence: `scroll-07.png` shows the top row and bottom row faded and blurred, with the centre column sharp. `scroll-08.png` shows the same effect from a different scroll position, with one card at the bottom edge at very low opacity (`@BowTiedQilin`, `@gokul_l`, `@dadoos_`). `scroll-09.png` is past the wall and shows the wall's bottom edge blurred into the page.

**Trigger:** Scroll position. Each card's opacity and blur depend on its distance from the viewport's top and bottom edges. (Estimated. Not confirmed by captured keyframes.)

**What moves:**
- Per card: `opacity` falls toward the edges (about 1 to about 0.2), and `filter: blur()` rises toward the edges (about 0 to a few px). (Estimated values, from frames.)
- Per column: a vertical offset that creates the staggered start points. Columns may also drift at slightly different rates on scroll (not confirmed; the frames do not show it clearly).
- The page does not move on this effect. Only the cards change.

**Timing:**
- No captured timing for this effect. The only visible transitions on those card elements are hover-related (`div.bg-surface-75.border.group-hover/tweet-card:border-foreground-muted`, 0.15 s, `cubic-bezier(0.4, 0, 0.2, 1)`, 15 entries). Those are hover border changes, not the wall effect.
- Scroll-linked, so there is no duration. Estimated: the blur and opacity curve is continuous and maps the card's position within a band of about 15% of the viewport height at each edge.

**Technique:**
- Preferred: CSS scroll-driven animation with `animation-timeline: view()` and `animation-range` for each card, animating `opacity` and `filter`. (Estimated. The capture did not record any `animation-timeline` text, so this is our suggested build, not a confirmed match.)
- Fallback: a small scroll listener (`requestAnimationFrame`) that computes each card's `getBoundingClientRect()` and sets `--edge` (0 to 1) on the card, then `opacity` and `filter` come from that value.
- Overlap note: the blur-rise scroll reveal we already have fades in on enter. This effect stays blurred while the card is on screen and changes continuously with scroll. Only the edge-depth part is new.

**Settings worth exposing:**
- Edge band height (percent of viewport), default about 15%
- Max blur (px), default about 4 px
- Min opacity at the edge, default about 0.2
- Column offsets (stagger amount per column)
- Optional per-column drift speed (0 = static)
- Apply to top edge only, bottom edge only, or both

**Vibe tags:** premium, calm, minimal

**Voice phrases:**
- "blur the cards as they scroll off the top and bottom"
- "staggered testimonial columns that fade at the edges"
- "depth blur on scroll for a card grid"
- "make the cards blur out when they leave the screen"

**Build difficulty:** medium (small JS for the fallback, or CSS scroll-driven animation where supported)

---

## Component 2: Staggered pulse dots (typing or loading)

**Name:** Staggered pulse dots
**Category:** background / micro-interaction (loading and typing indicator)

**What you see:** A small chat-style bubble with three dots inside the "Realtime" card. The dots pulse in sequence to show that someone is typing. The bubble sits over a faint grid.
- Frame evidence: `scroll-02.png` shows the bubble at about x 545 to 612, y 435 to 467, with three dots. The single frame does not show the pulse, so the timing below comes from the animation record.

**Trigger:** Always on while the card is in view (estimated). The `animations` record shows the loop running with infinite iterations, with no hover or scroll dependency.

**What moves:**
- Three dots, each `opacity` 1 to 0.5 to 1 in a loop.
- Each dot starts at a different delay, so the pulse runs left to right.

**Timing (exact from capture.json):**
- Duration: 600 ms per cycle (all three dots).
- Delays: 0 ms, 200 ms, 400 ms (exact).
- Iterations: infinite (exact).
- Easing per keyframe: `cubic-bezier(0.4, 0, 0.6, 1)` (exact).
- The animation-level `easing` is `linear`, so the keyframe easing is what shapes the pulse.

**Technique:**
- Pure CSS `@keyframes` with `opacity` only, three elements with `animation-delay` set to 0, 200 and 400 ms.
- No JS needed.
- Note: the record lists nine pulse entries, in three sets of 0, 200 and 400 ms delays. The likely cause is three separate dot groups on the page (only one is visible in `scroll-02.png`), so it is one effect, not three.

**Settings worth exposing:**
- Dot count (default 3)
- Cycle duration (default 600 ms)
- Stagger between dots (default 200 ms)
- Minimum opacity (default 0.5)
- Dot colour and size

**Vibe tags:** minimal, techy, calm

**Voice phrases:**
- "add three pulsing dots for typing"
- "a loading indicator with staggered dots"
- "animated ellipsis for a chat bubble"

**Build difficulty:** easy (CSS)

**Honest note:** This is a common pattern. It is specced only because the exact timing is recorded and it is a clean, reusable example. It is the weakest of the two.

---

## Not specced (checked, nothing distinctive)

- Hero and nav hover (`hover-02` to `hover-09`): 0.2 s colour and background change, with `scale` in the transition list but no captured value. Plain.
- Nav dropdown open: opacity, scale and visibility over 0.2 s (`div.origin-top-center`). Standard.
- Load-in `fadeIn`: 300 ms, delayed 300 ms. Plain fade.
- Logo strip and storage tiles: `marquee` (35 s) and `marquee-reverse` (30 s) tracks. Covered by the edge-fade marquee we already have.
- Globe in the "Edge Functions" card (`scroll-00.png`): a 1 s `ease-out` transform to `scale-[80%]` and a 0.75 s `ease-out` transform on `pointer-events-none` elements were recorded. The trigger and the target element are not identifiable from the capture, so no spec. Worth a second capture with a scroll-in trace if we want it.
- 75 `rect` opacity transitions (0.4 s, `ease`): the element and its trigger are not identified in the capture, so no spec.

---

## Summary for the index

| Effect | Category | Difficulty |
|---|---|---|
| Depth-blur testimonial wall | scroll | medium |
| Staggered pulse dots | background / micro | easy |
