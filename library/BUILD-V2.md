# Build round v2 (from effects-scout-v2)

Read `library/BUILD-BRIEF.md` and `library/CONTRACT.md` first. Everything there applies. This file adds what's different this round.

## Your spec
There are no capture frames this round. Each effect's spec is its entry in `library/scout/effects-scout-v2-2026-11-03.json`. Print yours with:

```bash
python3 -I -c "import json,sys; d=json.load(open('library/scout/effects-scout-v2-2026-11-03.json')); [print(json.dumps(e, indent=1)) for e in d['effects'] if e['name'] in sys.argv[1:]]" <name> <name> ...
```

The `timing` values came from real CSS/JS (unless `estimated: true`), so use them. `seenOn` and `references` say where they came from.

## Sources
- `references` marked `port-ok` (Magic UI, Motion-Primitives, Inspira UI, Animata, Eldora UI, Cult UI: MIT; canvas-confetti: ISC) may be read on GitHub and adapted. Rewrite them as a plain-JS Lively component; don't paste React. When you adapt one, add the header comment `Adapted from <owner/repo>/<path>, <license>, (c) <holder>` and a `credits` entry. Check the repo's LICENSE file yourself and report the exact copyright line.
- `reference-only` and anything without a reference: build it from the description, in your own code.
- Don't edit `lively/components/LICENSES.md`. List what you adapted in your reply and the lead will add the notices.

## Lively's limits
- Never add content. Decorative layers (`data-lv-fx-layer` spans, a canvas, an SVG overlay) are fine. Text the user would read must already be on the page or come from a CSS variable setting (for example a cursor label `--lv-cursor-label: "View"`).
- Never change the element's layout (width, height, margin, padding, display, position). If you need `position: relative` for an overlay, follow the CONTRACT rule for it.
- Canvas: cap devicePixelRatio at 2, pause when off screen (IntersectionObserver) or when the tab is hidden, and keep it to 1 static frame or nothing under `prefers-reduced-motion`. Remove the canvas and stop every loop on cleanup.
- `--lv-fx-in` must animate the effect in (0 → 1), and `--lv-fx-strength`, `--lv-fx-speed` and `--lv-fx-color` must work wherever they make sense.

## Phrases
These 35 effects are being built at the same time by 7 builders, so also keep clear of the others' obvious phrases. Make yours specific to your effect's look ("marching ants", "meteor shower"), not generic ("add sparkle to the background" could belong to 3 of them):

marker-highlight, cube-letter-flip, scroll-word-fill, letter-wave, sparkle-text, slice-glitch, line-shadow-text, box-wipe-reveal, color-sweep-reveal, pixel-tile-reveal, sliding-highlight-pill, direction-aware-overlay, arrow-nudge, slide-cover-arrow, clip-skew-frame, meteor-shower, film-grain, aurora-ribbons, light-rays, retro-perspective-grid, flicker-grid, cursor-lit-grid, ripple-rings, halo-pulse, marching-ants, steering-cursor, label-follower-cursor, hover-lens, corner-brackets, border-trace-draw, scroll-velocity-drift, velocity-skew, aperture-reveal, scroll-trace-line, confetti-burst

## Verify
As in BUILD-BRIEF, with your assigned port. In the voice-path check, use a test element that suits the effect: an `<img>` for image effects, a `<nav>` with links for the nav pill, a long paragraph for scroll effects, a button for press effects. Also check that "<your example> on hover" doesn't add `data-lv-hover`, and that "make it stronger" changes `--lv-fx-strength` without errors.
