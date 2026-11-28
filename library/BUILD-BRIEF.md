# Builder brief (shared by every component builder)

You're building animated effect components for Lively, a voice-driven live UI editor at /Users/rehan/Projects/Lively.

## Read first
- `library/CONTRACT.md`: the component contract. Follow every rule, including `demo`, `vars` (mark self-animated variables `'internal'`) and clean-up.
- The spec section(s) named in your task, in `library/specs/`. Frames are in `library/captures/<site>/`; look at the frames the spec cites with the Read tool.
- `library/sources.md`: the license table. MIT sources (Magic UI, Motion-Primitives, Inspira UI, Splitting.js, AutoAnimate) may be adapted with a `credits` entry and a header comment "Adapted from <repo>/<path>, MIT, (c) <holder>". React Bits, Animate UI, Aceternity and GSAP are reference only. Never paste code from the captured sites.
- An existing component as a model: `lively/components/orbit-border.js` (layer span + setup/cleanup) or `lively/components/shimmer-text.js` (pure CSS).
- How the host applies effects: search `lively/lively.js` for "Effects: animated components" and `function fx(`.

## Phrases
Before writing `match`, grep `LIBRARY` in `lively/lively.js` and every `match:` in `lively/components/*.js` so your phrases don't collide. Use the phrase hints in your task. Avoid bare single words that are already taken ("glow", "bounce", "pop", "fade", "slide", "blur", "grow", "lift", "tilt" are hover/animation phrases in the library), and combine them with a noun instead ("tilt on hover" is taken, so use "3d tilt", for example).

## Files
Write only your own component files in `lively/components/`. Don't edit lively.js, the gallery, the registry or other components. If you think the host needs a change, say so in your reply.

## Verify (required)
1. `node --check` each file.
2. Start the server in the background: `node /Users/rehan/Projects/Lively/server.js /Users/rehan/Projects/Lively/library --port <your port>`. The gallery at `/` loads every component in `lively/components/registry.json`; some may not exist yet, and their 404s are fine.
3. Use a Playwright script (`playwright-core` is installed; `chromium.launch({ channel: 'chrome', headless: true })`) saved in `/private/tmp/claude-501/-Users-rehan-Projects-Lively/b857fc6b-a3f9-4ec4-b578-79ec93def9db/scratchpad/`. For each component:
   - no console errors from your file
   - screenshots of its gallery card at rest and mid-effect (hover with `page.mouse.move`, scroll, or wait as needed), and look at them
   - the real voice path: create a fresh element, call `Lively.apply('<your example phrase>', el)`, check `data-lv-fx` contains your name, then `Lively.apply('remove the effect', el)`, wait 1s, and check `el.outerHTML` (ignoring `data-lively-id`) equals the original
4. Kill your server.

Reply in under 10 lines: per component, what you built, the technique, credits, and the verification results (including anything that didn't pass).
