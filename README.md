# Lively

Talk to your UI while it changes. Hold a key, say "make this bigger and glassy", and the page morphs as you speak. Start from an empty page by describing components: Lively builds them from 940 open-source components while you type. When you like it, hand everything to Claude Code to write into your source.

## Run the demo

```bash
npm install
npm run dev
```

- http://localhost:4400 is a sample home screen to restyle.
- http://localhost:4400/new.html is an empty canvas to build on.

Use **Chrome or Safari** for voice (it uses the browser's Web Speech API; in Chrome, audio is sent to Google for transcription). Typing works in every browser.

| Do this | To |
|---|---|
| **Click** anything | Select it. It stays selected, so "it" and "this" mean it until you click something else |
| **Esc** | Select the whole screen ("center it on the screen", "make it dark") |
| Double-click | Select what holds the selection |
| **⌘-click** | Use the page itself (follow a link, press a button) |
| Tap the mic, or double-tap **⌥** | Talk hands-free: every pause acts on what you just said while it keeps listening |
| Hold **⌥ Option** (or the mic button) and talk | Push-to-talk: one change, release to keep it |
| Press **/** and type | Same thing, typed |
| **↑ / ↓** while talking | Grow or shrink the selection to the parent or child |
| **+** button, or say "add a pricing section" | Build a new component |
| Grid button, or the selection pill | See what's selected, its parts, and phrases that suit it |
| Gear button | Add your Anthropic or OpenAI key and pick a model |
| Undo button, "undo", or **⌘⌥Z** | Step back, including removing a built component |
| Copy button | Copy everything for Claude to write into your code |

### Talking hands-free

Talk to it like a chat assistant: "build me a landing page for a coffee shop" … "make the heading bigger" … "add a pricing table below it" … "center it on the screen". Each sentence is acted on as soon as you pause, while the mic keeps listening, and a conversation panel shows what you said and what Lively did. Sentences run in order, so "build a pricing table" then "make it blue" turns the new table blue. Builds and rewrites stream onto the page as the model writes them. Say "never mind" to drop a sentence.

What each sentence does: library phrases (sizes, colours, glass, motion, centering…) apply instantly to the selection; "add/build a …" builds a new component; anything else said about something Lively built rewrites that component in place ("swap the buttons for an email signup"); anything else goes to the model as style changes. Everything is undoable.

You can also name parts of the page instead of clicking: "make the **nav bar** dark", "move the **stats** to the top". Names come from `data-lively-name`, `aria-label`, `id`, and tags like `nav` and `footer`.

## Desktop app

Download the latest `.dmg` from [Releases](https://github.com/reh8n/lively-voice-ui-editor/releases) (Apple silicon, macOS 14+), drag Lively into Applications, then right-click → Open the first time (it isn't notarized). Voice in the app uses OpenAI speech-to-text, so add an OpenAI key in settings.

The app keeps itself up to date: on launch and every few hours it checks this repository's latest release, and when there's a newer one it offers **Update and restart** (or Lively › Check for Updates…). It downloads the release's mac `.zip`, checks its sha256, swaps itself in place and reopens. Run from source with `npm run app`; build with `npm run dist`.

## The phrase library

About 120 phrases run instantly, with no AI call, in 11 groups. Open the grid button to browse and try them.

- **Size & spacing:** bigger, smaller, more breathing room, compact, wider, taller, full width, full height
- **Surface styles:** liquid glass, neumorphism, pressed in, claymorphism, neo-brutalism, material, minimal, skeuomorphic, neon (any colour), gradient, animated gradient, dark/light, high contrast, primary/secondary/ghost button
- **Shadow & depth:** drop shadow, subtle, flat, inner shadow, hard shadow, glow, "make it pop"
- **Shape & border:** rounder, square corners, pill, circle, tilt, thick/dashed/dotted border, no border
- **Colour:** 35 colour names with shades ("light blue", "deep purple") for background, text, border, glow or gradient; vibrant, muted, grayscale, brighter, dimmer
- **Typography:** bold, italic, all caps, title case, underline, letter spacing, line height, serif/sans/mono/rounded fonts, gradient text, text shadow
- **Layout:** center, align left/right, space between, columns, stack, side by side, reverse, wrap, move to top, sticky, hide/show
- **Motion:** fade in, slide in from any side, pop in, blur in, flip in, one by one (staggered), bounce, pulse, float, spin, shake, wiggle, glowing, breathe, faster/slower, stop, replay
- **Hover & press:** lift, grow, glow, brighten, darken, tilt or underline on hover; press effect
- **Effects:** blur, semi-transparent, opaque, smooth transitions
- **Editing:** reset this, undo, start over, "more" and "less", "no, …" to correct yourself

Speech works like a dial: "bigger… more… more" compounds, "bigger, no, smaller" corrects itself, and "a bit" or "a lot" sets how far it goes. Anything the library doesn't know goes to Claude, which answers with the same operations, or with a question and options when the request is vague.

Add your own phrases:

```js
Lively.register({ cat: 'Brand', label: 'Cozy', example: 'make it cozy', match: /\bcozy\b/,
  ops: [{ op: 'scale', mode: 'spacing', factor: 1.2 }, { op: 'preset', name: 'rounder' }] });
```

## Animated effects

Point at something and say "add a glowing border", "make the text shimmer", "reveal these on scroll", "make the logos scroll" or "roll the numbers up". The effect animates in. Then "stronger", "subtler", "faster", "slower" or "remove the effect" adjust it.

Effects live in [lively/components/](lively/components/), one dependency-free file each, following [library/CONTRACT.md](library/CONTRACT.md). To see them all with live settings:

```bash
node server.js library --port 4410
```

How they're made: [tools/capture.mjs](tools/capture.mjs) records a site's load-in, scroll and hover motion plus its animation data, an agent writes a spec ([library/specs/](library/specs/)), and the effect is written from that spec and the MIT-licensed references in [library/sources.md](library/sources.md). Credits are in [library/CREDITS.md](library/CREDITS.md). After adding a component, run `node tools/build-registry.mjs`.

## Text and new elements

- **Change text:** "change the text to Get started", "make the button say Join the beta", "rename it Pricing", or "replace free with pro" (every match inside what you're pointing at). New text keeps the casing of the words it replaces and fades in.
- **Add an element:** "add a box below this", "add a heading that says Our work", "add a button that says Sign up and make it red", "add a divider above this". Kinds: box, heading, text, button, link, divider, image placeholder, spacer. Headings, text, buttons and links copy the classes of a matching element nearby, so they match the page. Use "below", "above", "inside" or "at the top of" to say where it goes. Otherwise it goes inside containers and after anything else. Whatever you say next applies to the new element.
- **Animations:** along with the named animations (fade, slide, pop, bounce, drop in, roll in, swing, jelly…), Claude can write a custom keyframe animation for anything else you describe.

All of these can be undone, and "flash it out" reports them: new elements as markup with where they go, and text edits as before → after.

## Building from an empty state

On an empty page (or after pressing **+**), describe a component: "a pricing table with three tiers", "a login form", "testimonials from customers". The best match morphs onto the page as you type, and the closest alternatives appear as pills you can switch between. **Enter** keeps it. Navigation goes to the top, heroes go under it, footers go to the bottom, and everything else goes after what you last touched. Once a component is on the page, every phrase in the library works on it.

With an API key set, Claude then tailors the component to your description (copy, number of items, colours) and it morphs into the tailored version. Without a key, you get the library version as-is.

### The component catalog

[catalog/components.json](catalog/components.json) indexes 940 Tailwind CSS components from three MIT-licensed libraries:

| Library | Components | Source |
|---|---|---|
| HyperUI | 303 | https://github.com/markmead/hyperui |
| Meraki UI | 228 | https://github.com/merakiuilabs/merakiui |
| Flowbite | 409 | https://github.com/themesberg/flowbite |

Each entry has its library, license, source page, category, name, search tags and HTML. Licence notices are in [catalog/LICENSES.md](catalog/LICENSES.md). To rebuild or update it, clone the three repositories and run:

```bash
node scripts/index-components.js --hyperui ../hyperui --meraki ../merakiui --flowbite ../flowbite
```

Components are styled by Tailwind's in-browser compiler, loaded from jsDelivr the first time you build something. Only Tailwind's theme and utilities are loaded, without its CSS reset, so your page's existing styles aren't touched.

## Claude for new phrases and tailoring

Open settings (gear) and paste your Anthropic API key. Lively checks it with Anthropic, then saves it only on this machine in `.lively/config.json` (git-ignored, readable only by you). The page never reads it back, and settings only accept requests from localhost. If you don't add a key there, the server falls back to `ANTHROPIC_API_KEY` or `ant auth login`.

You can pick the model there too:

- **Claude Opus 5.5:** smartest; the default.
- **Claude Sonnet 5.5:** balanced.
- **Claude Haiku 5.5:** fastest, and the best fit for real-time phrases.

Requests run at low effort, with server-side refusal fallbacks on for Opus and Sonnet.

## Use it on your own project

Run the server against your built or static folder:

```bash
node /path/to/lively/server.js ./public
```

It injects `lively.js` into every HTML page. With another dev server (Vite, Next…), add the script yourself and point it at the Lively server:

```html
<script src="http://localhost:4400/lively/lively.js" data-endpoint="http://localhost:4400/lively"></script>
```

Add `data-lively-root` to the element new components should go into (it defaults to `<main>`).

## Flash it out

Everything is saved to `.lively/session.json`:

- **Style changes:** CSS selector, before and after values.
- **Built components:** their HTML, placement, library and licence.
- **Supporting CSS:** keyframes and hover rules the changes rely on.

Ask Claude Code to "apply the Lively session", or paste what the copy button gives you, and it writes it into your code in your own framework and styling approach. A dedicated Claude Code skill for this is the next step.

## License

MIT, see [LICENSE](LICENSE). Third-party code, models and photos keep their own licences: see `library/CREDITS.md`, `lively/vendor/README.md` and `lively/components/media/README.md`.
