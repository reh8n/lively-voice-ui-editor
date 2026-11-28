# Handoff: reel effects (3D page fly-through first)

**Branch:** feat/library-app   **Status:** effect 1 done; next effects waiting on the user
**Last updated:** 2026-11-29

## Goal & definition of done
Rebuild effects from a reel the user liked as Lively effect components (library/CONTRACT.md).
Effect 1, "3D page fly-through": page scrolls normally, then falls back into a tilted 3D floor and
you fly over its blocks as you scroll. Done = component file, registry rebuilt, headless Chrome
check (gallery + long page + voice apply/remove), committed. Remaining reel effects come one at a time
when the user asks: object-click momentum, particle disintegration, genie scroll, 3D product flip,
hyperspace tunnel, click-path reveal, cylinder carousel, agentic build.

## Out of scope
lively/lively.js and server.js (another session has uncommitted work there), designs/, home/.

## Milestones
- [x] 1. `lively/components/page-flythrough.js` + registry/CREDITS rebuild

## Decisions
- Tilt direction is "top falls away" (Star Wars crawl floor): upcoming content enters near the camera and recedes. Reason: the opposite direction puts the camera inside the already-read content.
- Children lift with `translate`/`rotate` (not `transform`) so their own transforms survive; lift varies by nth-child (1 / 0.45 / 0.75).
- 3D is only switched on (`data-lv-fly-active`) while tilted, so at the top of the page `position: fixed` children behave normally.
- Parent gets `overflow-x: clip` while active (body itself if the effect is on body; never html) so lifted blocks can't add a sideways scroll.

## Not verified / known limits
- While the tilt ramps in (~0.2–1 screen into the element) the document's scrollHeight grows temporarily (4111 → 5597 px in the test) because the near edge projects far down. Back to normal once fully tilted. Scroll position isn't affected.
- If the element or a child has overflow hidden, opacity < 1, filter or clip-path, the 3D lift flattens (browser rule).
- Safari and Firefox not checked; Chrome only.

## How to verify
- Gallery: `node server.js library --port 4410`, open http://localhost:4410, card "3D page fly-through", scroll inside it.
- Any page: say/type "add a 3d fly-through as I scroll" with the page targeted, then scroll.

## Next step
Wait for the user to pick the next reel effect.
