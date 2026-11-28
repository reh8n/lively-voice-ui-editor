# Animated UI sources for Lively (vanilla JS + CSS ports)

Researched 2026-11-02. Stars/dates from the GitHub API; LICENSE text read directly from each repo unless marked "not verified".
This is engineering notes, not legal advice. Rule of thumb: "Port with credit" = MIT/permissive, keep copyright + license notice in a THIRD_PARTY file and a header comment on the ported file.

## 1. Table

| Library | Stars / last push | License (as read) | Allowed use for us | Framework / built on | Best components for us |
|---|---|---|---|---|---|
| Magic UI `magicuidesign/magicui` | ~23k / 2026-11-02 | MIT | **Port with credit** | React + Tailwind; Motion (framer-motion) for some, mostly CSS keyframes, canvas for particles | border-beam, shine-border, magic-card (spotlight), marquee, number-ticker, aurora-text, animated-gradient-text, text-reveal, hyper-text, meteors, particles, ripple, blur-fade, animated-beam |
| Motion-Primitives `ibelick/motion-primitives` | ~6.9k / 2026-09-28 | MIT (file is `LICENCE.md`) | **Port with credit** | React + Motion | spotlight, glow-effect, border-trail, magnetic, text-scramble, text-shimmer, text-effect, text-morph, text-roll, animated-number, infinite-slider, tilt, cursor, in-view |
| Inspira UI `unovue/inspira-ui` | ~5.1k / 2026-10-17 | MIT | **Port with credit** | Vue 3 + Nuxt + Tailwind; mix of CSS, motion-v, canvas/WebGL | card-spotlight, glow-border, border-beam, aurora-background, hyper-text, marquee, number-ticker, meteors |
| AutoAnimate `formkit/auto-animate` | ~14k / 2026-07-10 | MIT | **Port with credit** (or just depend on it; ~2KB) | Vanilla core (framework-agnostic), WAAPI | Auto enter/leave/move animation for DOM mutations. Best fit for "apply to existing element" |
| Splitting.js `shshaw/Splitting` | ~1.8k / 2024-06-19 (stable, quiet) | MIT | **Port with credit** (or depend) | Vanilla JS, exposes CSS vars (`--char-index`, `--word-index`) | Char/word/line splitting for CSS-only text reveals |
| Uiverse `uiverse-io/galaxy` | ~14.7k / 2024-09-02 | MIT (repo). Site elements are individually submitted; site says MIT | **Port with credit** (verify per element on uiverse.io that it shows MIT and note author) | Plain HTML + CSS (or Tailwind) | Buttons, loaders, glow borders, toggles, hover effects: already CSS-only |
| Codrops demo repos `github.com/codrops/*` | per-repo, 60-1200 / very active (Oct 2026) | MIT on the demo repos checked (ScrollBasedLayoutAnimations, OnScrollColumnsRows, ConnectedGrid, AnimatedCodeBackground, etc.); a few repos list no license (e.g. SeatPreview) | **Port with credit** where repo has MIT; **Reference only** where no license file | Vanilla JS/CSS, usually GSAP (+ some WebGL/three.js) | Text styling/hover effects, grid & scroll-driven reveals, cursor & hover effects |
| Mouse Follower `Cuberto/mouse-follower` | ~0.8k / 2026-08-31 | MIT | **Port with credit** | Vanilla JS + GSAP | Custom cursor with states, magnetic |
| React Bits `DavidHDev/react-bits` | ~51k / 2026-10-31 | **MIT + Commons Clause** (custom; GitHub shows NOASSERTION) | **Reference only** | React (JS/TS, CSS/Tailwind variants); GSAP, Motion, canvas, WebGL (OGL/three) | SpotlightCard, GlareHover, StarBorder, ElectricBorder, BorderGlow, ShinyText, GradientText, DecryptedText, ScrambledText, SplitText, ScrollReveal, Magnet, CountUp, Aurora, Beams, Particles, Silk |
| Animate UI `imskyleen/animate-ui` | ~4.8k / 2026-10-27 | **MIT + Commons Clause** (custom; copyright Elliot Sutton) | **Reference only** | React + Motion + Tailwind | Animated icons, primitives (effects: shine, particles, etc.), text components |
| Aceternity UI `ui.aceternity.com` (not an open repo; shadcn registry) | n/a | Site statement: free for personal and commercial projects, no resale or redistribution "as a competing library"; no OSS LICENSE file; premium blocks are paid | **Reference only** | React + Motion + Tailwind; some three.js/canvas | spotlight, background-beams, moving-border, text-generate-effect, hover-border-gradient, lamp, sparkles, meteors, floating-dock |
| Hover.css `IanLunn/Hover` | ~29k / 2023-10-28 | Dual: free "personal/open source" (MIT, but "your application can't be sold", modifications must stay open source) or paid commercial licenses | **Avoid** (reference the ideas only) | Pure CSS (SCSS/LESS) | Button hover transitions |
| Animate.css `animate-css/animate.css` | ~83k / 2024-07-29 | **Hippocratic License 2.1** (human-rights conditions; GitHub shows NOASSERTION) | **Avoid** porting; reading for keyframe ideas is fine | Pure CSS keyframes | Fade/bounce/zoom entrances. Trivial to rewrite ourselves |
| tholman/cursor-effects | ~4k / 2026-02-26 | No license file (GitHub shows none; README only says "MIT af" informally) | **Reference only** | Vanilla JS + canvas | Fairy dust, snowflake, trailing cursor effects |
| GSAP `greensock/GSAP` | ~30k / 2026-04 | Custom "Standard no-charge" license. **Not verified from the repo in this pass** (GitHub shows no SPDX); it has historically barred use in tools that compete with GSAP/visual animation builders | **Reference only** (don't bundle until the license is read and cleared against Lively's use as an animation-editing overlay) | JS animation engine | Codrops/GSAP demos for timing ideas |

Not found as a repo under the guessed names: "tympanus" (the real org is `codrops`) and any official GitHub for Aceternity UI.

## 2. Component family -> best reference implementation

Paths are in the repo's default branch. "Port" entries are MIT; "Ref" entries are reference-only, so rewrite from scratch.

| Family | Best sources |
|---|---|
| Spotlight / glow-follow card | Port: `magicuidesign/magicui` `apps/www/registry/magicui/magic-card.tsx`; `ibelick/motion-primitives` `components/core/spotlight.tsx`, `glow-effect.tsx`; `unovue/inspira-ui` `app/components/inspira/ui/card-spotlight/CardSpotlight.vue`. Ref: React Bits `src/content/Components/SpotlightCard`, `Animations/GlareHover`. Vanilla recipe: pointer coords into `--mx/--my`, then `radial-gradient(circle at var(--mx) var(--my), ...)` |
| Animated gradient / glow border | Port: magicui `border-beam.tsx`, `shine-border.tsx`; motion-primitives `border-trail.tsx`; inspira `border-beam/BorderBeam.vue`, `glow-border/GlowBorder.vue`. Ref: React Bits `Animations/StarBorder`, `ElectricBorder`, `Components/BorderGlow`; Aceternity moving-border. CSS tricks: `@property --angle` + `conic-gradient`, or `offset-path` |
| Text reveal | Port: magicui `text-reveal.tsx`, `blur-fade.tsx`; motion-primitives `text-effect.tsx`; Splitting.js (`src/plugins`, CSS vars) + CSS `animation-delay: calc(var(--char-index) * 30ms)`. Ref: React Bits `TextAnimations/SplitText`, `BlurText` |
| Text scramble / decrypt | Port: motion-primitives `text-scramble.tsx`; magicui `hyper-text.tsx`; inspira `hyper-text/HyperText.vue`. Ref: React Bits `TextAnimations/ScrambledText`, `DecryptedText`. Standalone: `Recidvst/scrambling-letters` (MIT, small) |
| Text shimmer / gradient text | Port: motion-primitives `text-shimmer.tsx`; magicui `animated-gradient-text.tsx`, `aurora-text.tsx`. Ref: React Bits `ShinyText`, `GradientText`. Pure CSS: `background-clip:text` + animated `background-position` |
| Marquee | Port: magicui `marquee.tsx` (CSS keyframes, pause on hover); motion-primitives `infinite-slider.tsx`; inspira `marquee/Marquee.vue`. Pure CSS translateX loop with duplicated children |
| Magnetic button | Port: motion-primitives `magnetic.tsx`; `Cuberto/mouse-follower`. Ref: React Bits `Animations/Magnet`. About 20 lines of vanilla: pointer delta, clamped, `transform: translate()`, spring back |
| Mesh / aurora gradient background | Port: inspira `aurora-background/AuroraBackground.vue` (CSS); magicui `aurora-text.tsx`, `retro-grid.tsx`, `dot-pattern.tsx`. Ref: React Bits `Backgrounds/Aurora`, `SoftAurora`, `Silk` (WebGL, heavy). Prefer layered blurred radial-gradients with animated `background-position` or `@property` |
| Scroll reveal | Port: magicui `blur-fade.tsx`; motion-primitives `in-view.tsx`; AutoAnimate for mutations. Vanilla: IntersectionObserver + CSS class. Codrops `ScrollBasedLayoutAnimations`, `OnScrollColumnsRows` (MIT) for scroll-driven ideas. Ref: React Bits `ScrollReveal`, `AnimatedContent` |
| Number ticker | Port: magicui `number-ticker.tsx`; motion-primitives `animated-number.tsx`, `sliding-number.tsx`; inspira `number-ticker/NumberTicker.vue`. Ref: React Bits `CountUp` |
| Beams / particles / meteors | Port: magicui `meteors.tsx`, `particles.tsx` (canvas), `animated-beam.tsx` (SVG), `ripple.tsx`, `confetti.tsx`; inspira `meteors/Meteors.vue`. Ref: React Bits `Backgrounds/Beams`, `Particles`; tholman/cursor-effects (canvas particle cursor) |
| Cursor effects | Port: `Cuberto/mouse-follower`, motion-primitives `cursor.tsx`, magicui `pointer.tsx`. Ref: tholman/cursor-effects, React Bits `BlobCursor`, `TargetCursor` |
| Enter/leave/reorder of existing DOM | AutoAnimate `src/index.ts` (WAAPI, MutationObserver-based, works on any parent element) |

## 3. License traps

1. **Commons Clause on React Bits and Animate UI.** Text read: usage "as part of an application, website, or product" is fine, but you may not "sell, sublicense, or redistribute the components themselves... whether alone, in a bundle, or as a ported version" (React Bits wording; Animate UI says "in their original form"). A vanilla port of React Bits code is explicitly a "ported version". Lively's component set is a library of components applied at runtime, so shipping a port is exactly the risky case. Read these for technique and write original code. Don't copy-paste, don't transliterate line by line. (Animate UI's "original form" wording is slightly looser, but treat it the same.)
2. **GitHub shows NOASSERTION** for React Bits, Animate UI, Hover.css and Animate.css. Those are custom licenses, not MIT, so don't trust the badge.
3. **Hover.css**: the free tier says the application "can't be sold" and modifications "remain open-source". That conflicts with a closed commercial product. Avoid.
4. **Animate.css (v4)** is under the Hippocratic License 2.1 with human-rights compliance conditions and a termination clause. Not a normal permissive license, so avoid copying. The keyframes are generic and easy to rewrite.
5. **Aceternity UI** has no public OSS license file. The site says no resale or redistribution as a competing component library. Reference only.
6. **No license file = all rights reserved** (tholman/cursor-effects, some Codrops repos like SeatPreview). A README joke doesn't grant rights. Reference only.
7. **Uiverse.io**: the repo is MIT, but individual elements are user-submitted. Check each element's license shown on its page and keep the author credit.
8. **GSAP**: license not verified in this pass. The Codrops demos that depend on GSAP are MIT for the demo code, but GSAP itself is separately licensed. Don't add GSAP to the Lively bundle without reading its terms.
9. **Porting React to vanilla**: even for MIT sources, keep the copyright line + MIT text in a THIRD_PARTY_LICENSES file and a "Adapted from <repo>/<path>, MIT, (c) <holder>" comment on the ported file. Copyright holders: Magic UI; ibelick (2024); rahulv.dev (2024-2026) for Inspira; FormKit Inc. (2022) for AutoAnimate; Stephen Shaw (2018) for Splitting; Uiverse.io (2023).
10. Even for reference-only sources, don't copy their exact CSS values or code structure. Keep to the general technique (conic-gradient border, pointer CSS vars, etc.), which isn't copyrightable.
