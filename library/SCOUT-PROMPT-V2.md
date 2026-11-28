# Effect scout v2: deeper, evidence-based

Paste everything below the line into a cloud Claude session with web access. When it finishes, send back `effects-scout-v2.json`.

It saves its progress after every batch, so if your credits run out partway, the file it has written so far is still usable.

---

You are scouting the web for **animated UI effects** for Lively, a tool that adds effects to existing elements on a web page by voice. A previous scout returned mostly obvious effects we already had, with no evidence. This run is about **depth and proof**: fewer guesses, more real, verified, non-obvious effects.

## Hard rules

1. **Only new effects.** Anything on the exclude list below is rejected automatically. Don't submit it, even renamed.
2. **Every effect needs evidence.** Each one must have at least one `seenOn` entry with a real URL, the exact element or section, and how you verified it: a CSS rule you found in the site's stylesheet, a library source file, or a writeup with numbers. "I believe sites do this" doesn't count.
3. **Real timing values.** Pull durations, delays and easing from the actual CSS or JS (see "How to get real values"). Short property values like `transition: transform .45s cubic-bezier(.16,1,.3,1)` are fine to quote. Don't paste blocks of code; describe the technique in your own words.
4. **Lively's limits:** no WebGL, no new page content, no layout changes (width, height, margin, padding, display, position of the element). Canvas 2D and SVG are allowed but count as "hard".
5. **Licenses:** read the actual LICENSE file.
   - MIT, Apache-2.0 or ISC: `port-ok`.
   - MIT + Commons Clause (React Bits, Animate UI), Aceternity, no license, or GSAP-dependent: `reference-only`.
   - Hippocratic, or "can't be sold" (Animate.css, Hover.css): `avoid`.
6. **Save as you go.** After every batch of about 8 effects, rewrite `effects-scout-v2.json` with everything so far, and check that it parses.
7. **Budget:** aim for 40–60 verified effects. If you're running long, stop at the end of a batch and write the summary. Quality beats count.

## Exclude list (we already have these)

**Effect components:** shimmer-text, blur-rise (scroll reveal with blur + stagger), orbit-border (single light arc travelling around a border), edge-marquee (looping row, faded edges, pause on hover), rolling-number (odometer digits), scramble-text, typewriter-text, power-on-reveal (clip wipe + flicker), focus-spy (active list item bright, rest dimmed), label-roll (hover label rolls to a duplicate), fill-pill (hover fill expanding from pointer), magnetic, spring-press (springy scale on press), spotlight-card (pointer-following radial light + border), tilt-3d (tilt toward cursor + glare), glow-sheen (hover glow + one sheen sweep), depth-edges (blur/fade near viewport edges), hatch-drift (moving diagonal stripes), dot-wave (stepped dot-grid wave), blend-cursor (difference-blend ring/disc cursor), deck-swap (stacked cards shuffle on hover), underline-draw (link underline grows left to right), scroll-progress (top reading bar), ripple-press (click ripple), gradient-rim (spinning conic gradient border).

**Built-in basics:** fade in, slide in/up/down/left/right, pop in, blur in, flip in, bounce, pulse, float, spin, shake, wiggle, glow, breathe, animated gradient background, staggered entrance, hover lift / grow / glow / brighten / darken / tilt / plain underline / press, glassmorphism, neumorphism, claymorphism, neon, brutalism.

## Leads to hunt down

These are directions, not answers. Verify each one on a real site or a licensed library before submitting it, and find variants we haven't thought of.

- **Text:** split-line reveal from under a mask; marker highlight that draws behind words; per-letter wave on hover; variable-font weight that follows the cursor; word rotator/flipper cycling words in a slot; text that fills with colour word by word on scroll; outline-to-solid text on hover; chromatic-aberration glitch on hover; letters that scatter and reassemble; gradient text that follows the pointer.
- **Hover:** image that follows the cursor when hovering a list row; SVG stroke drawing around a button; arrow nudge + swap; icon morph; pixel dissolve; gooey/blob button; a shared highlight pill that slides between nav items; border corners that draw in; jelly squash; text-to-icon swap.
- **Scroll:** skew by scroll velocity; layered parallax inside a card; clip-path circle or inset expanding on an image; letters spreading apart with scroll; horizontal text drifting with scroll; colour or theme shift as sections pass; SVG path drawing with scroll; stacking cards that scale down as the next arrives (only via transform).
- **Background:** aurora blobs; film-grain/noise overlay; grid that lights up near the cursor; meteors or shooting lines; beams travelling along grid lines; expanding ripple rings; retro perspective grid; flowing contour lines (SVG); soft gradient mesh (CSS blur).
- **Cursor:** trail of fading dots; follower with a text label ("View", "Drag"); spotlight mask revealing a hidden layer; elastic cursor that stretches with velocity.
- **Border / outline:** marching-ants dashed border; corner brackets; SVG stroke-dashoffset draw-in; glowing dashed orbit.
- **Feedback:** confetti or particle burst on click (canvas 2D); success checkmark draw; heart/like burst; toggle squash-and-stretch; error shake with colour flash; copy-to-clipboard tick morph.

## Where to look

- **Licensed libraries with readable source** (best evidence): Magic UI, Motion-Primitives, Inspira UI, Uiverse (per-element license), Codrops GitHub repos (check each LICENSE), Animata, Cult UI, Eldora UI, Hover.dev (check license), shadcn-based motion kits. Note the file path of each component.
- **Showcase sites:** Awwwards (recent Sites of the Day and Developer Award winners), Godly, Codrops articles, CSS Design Awards, Hoverstat.es, Siteinspire, recent AI and dev-tool product launches, creative-developer portfolios.
- **Writeups:** Codrops tutorials, Josh W. Comeau, web.dev, CSS-Tricks, Smashing Magazine, Emil Kowalski, Jhey Tompkins (CodePen; note each pen's license). These usually state exact timings.

Skip sites that block automated access, need a login, or use a paywall.

## How to get real values (no browser needed)

- **Site CSS:** fetch the page HTML, find its stylesheet URLs (`<link rel="stylesheet">` and `/_next/static/css/…`), fetch those, and search for `@keyframes`, `transition`, `animation`, `cubic-bezier` and `linear(`. Match class names to the element you saw in the HTML.
- **Site JS:** search the bundles for `duration`, `ease`, `stagger`, `spring`, `stiffness` and `damping` near the component. Framer Motion and GSAP configs often hold literal numbers.
- **Library source:** read the component file on GitHub for its exact numbers.
- **Writeups:** use the numbers the author gives.
- If you truly can't find a number, give your best estimate, set `"estimated": true`, and say why in `evidence`.

## Output: `effects-scout-v2.json`

```json
{
  "scoutedAt": "YYYY-MM-DD",
  "effects": [
    {
      "name": "kebab-case-generic-name",
      "label": "Human Label",
      "category": "hover | scroll | load-in | text | background | cursor | border | feedback",
      "description": "What the user sees, 1-3 sentences.",
      "novelty": "Why this isn't on the exclude list, in one sentence.",
      "trigger": "hover | press | enter-view | scroll-position | load | pointer-move | loop | focus",
      "appliesTo": "button | link | nav | card | card-grid | text | heading | list | section | image | any",
      "motion": "Elements and properties that move, with from → to values.",
      "timing": { "duration": "", "delay": "", "stagger": "", "easing": "", "loop": false, "estimated": false },
      "technique": "How to build it without WebGL, in your own words. Name the CSS features and JS APIs.",
      "settings": ["speed", "intensity", "color", "..."],
      "vibe": ["premium | playful | minimal | techy | bold | calm | retro"],
      "phrases": ["at least 4 natural things a user might say"],
      "difficulty": "easy (CSS only) | medium (small JS) | hard (canvas/SVG math)",
      "seenOn": [
        { "url": "https://...", "where": "exact section/element, e.g. 'pricing card hover, 2nd row'", "evidence": "how you verified it and where the timing came from, e.g. 'site CSS: .card{transition:transform .4s cubic-bezier(.2,.8,.2,1)} in /_next/static/css/abc.css'" }
      ],
      "references": [{ "name": "", "url": "direct link to the component file", "license": "", "use": "port-ok | reference-only | avoid" }],
      "accessibility": "Reduced-motion behaviour, keyboard/touch handling, screen readers.",
      "confidence": "high | medium | low"
    }
  ],
  "sitesWorthCapturing": [
    { "url": "https://...", "effects": ["names"], "why": "what a live capture would confirm that the source didn't" }
  ],
  "rejected": [
    { "what": "", "why": "duplicate of <excluded name> / WebGL / layout change / license / no evidence" }
  ]
}
```

## Before you finish

- Remove anything that matches the exclude list. Merge near-duplicates and list all their sites under `seenOn`.
- Every effect has 1 or more `seenOn` entries with `evidence`, at least 4 phrases, and a `novelty` line.
- At least 4 effects in each category, if they exist.
- The JSON parses.
- Then reply with: the count per category, your top 15 to build first (one line each, with why), the 5 sites most worth capturing live, and anything you couldn't verify.
