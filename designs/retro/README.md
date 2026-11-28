# Retro Design System

A pixel-art UI kit for playful websites: pages that feel like an 8-bit game menu but still behave like a modern site. Inspired by [RetroUI](https://github.com/Dksie09/RetroUI) (pixel-styled React components with a Minecraft-style font and a cream-and-plum palette). This is an original system in that spirit, not a copy of its code or assets.

## Content fundamentals

The voice is a friendly game narrator: short, direct, a little cheeky.

- **Buttons are verbs, uppercase in the pixel face:** `START`, `SAVE GAME`, `TRY AGAIN`. Keep them to 1–2 words; the pixel face gets wide fast.
- **Body copy is sentence case in the mono face.** Never set paragraphs in Press Start 2P; it's for labels and headings only.
- Game metaphors are welcome where they're clear ("Level 3 of 5", "+50 XP", "Game over: your session expired"). Don't force them onto errors that need a plain explanation.
- No emoji in UI chrome. Pixel shapes do the decorating.

## Visual foundations

**Colour.** Cream `surface` paper, black `ink` and `border`, and four arcade fills: `plum` (primary/brand), `sun` (highlight, warning), `mint` (success), `cherry` (danger). Text on any fill is `on-accent` (near-black), never white. In the dark theme, ground and ink swap (cream ink on a deep plum-black ground) while the fills stay bright. Use at most one plum primary action per view.

**Type.** Two families:
- `pixel` → **Press Start 2P** (Google Fonts) for display, headings, buttons, badges and labels. Sizes stay on multiples of 4px so the glyphs stay crisp: 32 / 20 / 14 / 12.
- `mono` → **Space Mono** (Google Fonts) for body, inputs and captions: 18 / 15 / 13.

**The pixel border.** This is the signature. Every framed element gets a 4px border built from four `box-shadow`s (top, bottom, left, right) instead of a CSS `border`, which leaves the corners *notched* like a sprite. Raised elements add a hard 4px offset shadow (`shadow-pixel`) in the `border` colour; filled buttons add the inner `shadow-bevel`. Radius is `radius-none` everywhere. Never use soft blurs, gradients or rounded corners. The one patterned fill is the Modal's dithered checker overlay, built from hard-edged 4px squares.

**Spacing** is a 4px grid (`space-1` = one pixel unit). Cards pad at `space-4`, stack at `space-6`, page gutters `space-8`. Leave `space-2` (8px) of clear room around any pixel border so the notched outline isn't clipped.

**Motion.** Sprite timing: discrete 80ms frames with `steps(1)`, never eased; moves in whole 4px pixels; feedback in 2–4 frames. A small named set (pop, drop, wipe, shake, flash, bounce, float, blink), each with one meaning. All of it switches off under `prefers-reduced-motion`. Full rules in the Motion section.

**Focus.** 4px solid `focus` outline, offset 6px, so it clears the pixel border. Never remove it.

## Iconography

No icon set ships yet. When you add one, use 16×16 or 24×24 pixel-grid icons drawn as `<rect>`s with `fill="currentColor"`, no anti-aliased curves. Until then, use text labels.

## Logo

There is no logo. Set the product name in Press Start 2P, `ink` on `surface`.

## Using this system

- Components live in `components/bundle.js` as `window.Retro` and expect React 18 on the page; styles are in `components/bundle.css` (which also loads both Google Fonts).
- UI components: `Button`, `Card`, `Input`, `Badge`, `ProgressBar`, `Bubble`, `Loader`, and `Animate` (wraps anything in one of the system animations).
- Website elements: `Navbar`, `Hero`, `Section`, `FeatureCard`, `PricingCard`, `Accordion`, `Modal`, `Toast`, `Footer`. How to put a page together is in the Website section.
- Everything reads CSS variables from the tokens (`--plum`, `--border`, `--space-4`…), so switching theme needs no component changes.
