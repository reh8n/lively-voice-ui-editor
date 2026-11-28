# Sites to check by hand

Visit these in Chrome, look for effects not in our library, and note what you find. These are picked from memory of sites known for motion, so some may have redesigned. If a site is dull now, skip it and add a better one you come across.

**Already captured (skip):** linear, stripe, raycast, vercel, framer, resend, cursor, arc, rive, supabase, clerk, liveblocks, cuberto, locomotive, basement, rauno, railway, apple.com/airpods-pro, lusion.

**Already in the library (only note a clearly different version):** shimmer text, blur-rise reveal, orbit border, edge-fade marquee, rolling number, scramble, typewriter, power-on wipe, focus-on-scroll, label roll, fill on hover, magnetic, spring press, spotlight, 3D tilt, glow + sheen, depth edges, hatch drift, dot wave, blend cursor, deck swap.

## Sites

| # | Site | Why | Look at |
|---|---|---|---|
| 1 | https://mercury.com | Our capture was blocked, but polished motion | hero load-in, card hovers, scroll reveals |
| 2 | https://www.apple.com/vision-pro/ | Apple's scroll-driven storytelling | text that reveals or scales with scroll, sticky sections |
| 3 | https://family.co | Very playful, springy micro-interactions | button presses, toggles, icon morphs |
| 4 | https://teenage.engineering | Retro/hardware feel | hover states, product grid, odd text effects |
| 5 | https://pitch.com | Smooth product-marketing motion | section entrances, card stacks |
| 6 | https://www.warp.dev | Dev tool with terminal-style effects | text effects, glowing borders, background grids |
| 7 | https://tailwindcss.com | Animated hero and feature demos | hero, gradient lines/beams, code highlights |
| 8 | https://posthog.com | Playful, illustrated | hover wobble, sticker-like effects |
| 9 | https://superhuman.com | Premium, minimal | headline reveals, button hovers |
| 10 | https://ramp.com | Fintech, crisp motion | number effects, card hovers, scroll reveals |
| 11 | https://www.figma.com/config/ | Event site, usually bold motion | text, stickers, cursor effects |
| 12 | https://obys.agency | Agency known for text reveals | split-line reveals, hover image reveals |
| 13 | https://dennissnellenberg.com | Classic creative-dev portfolio | magnetic buttons, page transitions, list hovers |
| 14 | https://monopo.london | Studio site | cursor, text, scroll effects |
| 15 | https://lenis.darkroom.engineering | Smooth-scroll library demos | scroll-linked text and images |
| 16 | https://gsap.com/showcase/ | GSAP's own showcase of sites | follow 3–4 links that look lively |
| 17 | https://tympanus.net/codrops/demos/ | Hundreds of effect demos | hover, text, scroll and cursor demos (note each demo's license) |
| 18 | https://www.awwwards.com/websites/sites_of_the_day/ | Current award winners | open the 5 most recent |
| 19 | https://godly.website | Gallery of animated sites | open anything with a motion preview that catches your eye |
| 20 | https://www.hover.dev | Library of hover/interaction components | anything not in our list |
| 21 | https://uiverse.io | Community CSS elements | buttons, loaders, toggles, checkboxes |
| 22 | https://magicui.design | MIT library we reference | components we don't have yet |
| 23 | https://motion-primitives.com | MIT library we reference | components we don't have yet |
| 24 | https://reactbits.dev | Reference only (license) | effect ideas only; note them, we'll write our own |

## Getting real timings

**Easiest:** DevTools → ⋮ → More tools → **Animations**. Trigger the effect (hover, scroll, reload). The panel shows each animation's duration, delay and easing; click one to see its keyframes.

**Console snippet:** right-click the element → Inspect, then paste this into the Console. It prints what's animating on that element and its children, plus its transitions:

```js
(() => {
  const el = $0, out = [];
  for (const a of el.getAnimations({ subtree: true })) {
    const t = a.effect.getTiming();
    out.push({ name: a.animationName || a.transitionProperty || 'js', target: a.effect.target?.className?.toString().slice(0, 40), duration: t.duration, delay: t.delay, easing: t.easing, iterations: t.iterations, keyframes: a.effect.getKeyframes() });
  }
  const cs = getComputedStyle(el);
  console.log({ transition: `${cs.transitionProperty} | ${cs.transitionDuration} | ${cs.transitionTimingFunction}`, animations: out });
})();
```

Run it while the effect is playing: hover first, or scroll it into view and paste quickly. If it shows nothing, the effect is probably JS or canvas driven, so just note what it looks like.

## Sending results back

Any of these works:

- Fill `seenOn` (url + which element) and correct `timing` in `effects-scout.json`, and add new entries for effects it missed.
- Or just a quick list: **site · element · what it does · timing (if found)**. Screenshots or a screen recording help a lot for anything hard to describe.
