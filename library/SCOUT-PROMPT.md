# Effect scout: prompt for a cloud research session

Paste everything below the line into a cloud Claude session (Claude Code on the web, or any session with web access). When it finishes, send the `effects-scout.json` file it produces back to the Lively session. Lively will dedupe it, capture the best sites and build the effects.

---

You are scouting the web for **animated UI effects** that a live editing tool called Lively can add to existing elements on any web page by voice ("add a spotlight to these cards", "make the text scramble"). Find as many distinct, reusable effects as you can, describe each precisely enough for an engineer to rebuild it from scratch, and write them all to one JSON file.

## What counts as an effect

An effect is a motion or visual behaviour applied to an element that **already exists** on a page. It must not need new content, change layout (width, height, margin, padding, display, position), or need a 3D/WebGL scene. Good kinds:

- **hover**: buttons, links, cards (magnetic, fill, roll, glare, ripple…)
- **scroll**: reveals, scroll-linked progress, parallax, pinning effects that don't change layout
- **load-in**: entrance animations for a block or its children
- **text**: letter or word effects (scramble, split reveal, gradient sweep, wave, highlight-draw…)
- **background**: patterns, gradients, noise, grids, glows drawn behind content
- **cursor**: custom cursors, trails, followers
- **border / outline**: animated borders, outlines, underlines
- **feedback / micro-interaction**: press, success, error shake, toggles

Skip plain fades, plain colour changes, and anything that is a whole widget (carousel UI, modal, chart, globe, product demo).

## We already have these (don't resubmit unless clearly different)

shimmer-text, blur-rise (scroll reveal with blur + stagger), orbit-border (light travelling around a border), edge-marquee (looping row with faded edges), rolling-number (odometer digits), scramble-text, typewriter-text, power-on-reveal (clip wipe + flicker), focus-spy (active list item bright, others dimmed on scroll), label-roll (hover label rolls to a copy), fill-pill (hover fill from pointer), magnetic, spring-press, spotlight-card (pointer-following light), tilt-3d, glow-sheen (hover glow + sheen sweep), depth-edges (blur/fade near viewport edges), hatch-drift (moving diagonal stripes), dot-wave (stepped dot-grid wave), blend-cursor (difference-blend cursor), deck-swap (stacked cards shuffle on hover).

The library already covers basic fades, slides, pop-in, bounce, pulse, float, spin, shake, wiggle, glow, lift/grow/tilt on hover, glassmorphism, neumorphism, neon and animated gradients.

## Where to look

Search widely and keep going until the list stops producing new effects. Aim for 80 or more distinct candidates.

1. **Showcase galleries:** Awwwards (Sites of the Day, Honors), Godly, Land-book, Lapa Ninja, Minimal Gallery, SiteInspire, One Page Love, CSS Design Awards, Codrops (articles and demos), Hover States, Mobbin (web), Dark Mode Design.
2. **Studio and product sites known for motion:** design studios, dev-tool startups, AI product launches, portfolio sites of motion and creative developers.
3. **Open-source component libraries** (for the technique and a reference implementation): Magic UI, Motion-Primitives, Inspira UI, Animate UI, React Bits, Aceternity UI, Uiverse, Codrops GitHub repos, CSS-Tricks and web.dev articles, CodePen trending (note the pen's license).
4. **Specs and writeups:** blog posts that break down a site's animation (timings, easing, technique).

Don't log in anywhere, don't bypass bot protection or paywalls, and skip any site that blocks automated access.

## For each effect, record

- What it looks like and what triggers it, in plain words.
- Which elements and CSS properties move, with from → to values.
- **Real timing where you can find it** (duration, delay/stagger, easing curve). Get it from the site's CSS/JS, devtools-style inspection, a writeup, or the reference library's source. Mark estimates as estimated.
- The technique: CSS keyframes, transitions, clip-path/mask, `@property`, scroll-driven animations, IntersectionObserver, pointer events, canvas 2D, SVG…
- **Sources, with the license of anything code-based.** Read the actual LICENSE file, not the GitHub badge.
  - MIT, Apache-2.0 or ISC: "port-ok".
  - MIT + Commons Clause (React Bits, Animate UI), no license, Aceternity, or GSAP-dependent: "reference-only".
  - Hippocratic or "can't be sold" licenses (Animate.css, Hover.css): "avoid".
- **Never paste source code into the output.** Describe the technique in your own words and link to the file.

## Output

Write a single file, `effects-scout.json`, in this exact shape:

```json
{
  "scoutedAt": "YYYY-MM-DD",
  "effects": [
    {
      "name": "kebab-case-generic-name",
      "label": "Human Label",
      "category": "hover | scroll | load-in | text | background | cursor | border | feedback",
      "description": "What the user sees, 1-3 sentences.",
      "trigger": "hover | press | enter-view | scroll-position | load | pointer-move | loop | focus",
      "appliesTo": "button | link | card | card-grid | text | heading | list | section | image | any",
      "motion": "Elements and properties that move, with from → to values.",
      "timing": { "duration": "600ms", "delay": "0ms", "stagger": "80ms", "easing": "cubic-bezier(.16,1,.3,1)", "loop": false, "estimated": false },
      "technique": "How to build it without WebGL, in your own words.",
      "settings": ["speed", "intensity", "color", "distance"],
      "vibe": ["premium | playful | minimal | techy | bold | calm | retro"],
      "phrases": ["things a user might say to add it", "at least 3"],
      "difficulty": "easy (CSS only) | medium (small JS) | hard (canvas/SVG math)",
      "seenOn": [{ "url": "https://...", "where": "which element/section", "notes": "" }],
      "references": [{ "name": "Magic UI", "url": "https://github.com/.../file.tsx", "license": "MIT", "use": "port-ok | reference-only | avoid" }],
      "confidence": "high | medium | low",
      "notes": "Gotchas: accessibility, reduced motion, performance."
    }
  ],
  "sitesWorthCapturing": [
    { "url": "https://...", "why": "which effects are best seen live here" }
  ],
  "skipped": [
    { "what": "effect or site", "why": "needs WebGL / blocked bots / duplicate of X / license" }
  ]
}
```

Rules for the file:

- One entry per distinct effect. Merge near-duplicates and list every site that does them under `seenOn`.
- Generic names only. No brand names in `name` or `label`.
- Validate that the file parses as JSON before you finish.
- Finish with a short summary in chat: how many effects by category, the 15 you'd build first and why, and anything you couldn't verify.
