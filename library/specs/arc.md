# Motion spec: arc.net (reference only)

Source: `/Users/rehan/Projects/Lively/library/captures/arc/` (capture.json + PNG frames).
We rebuild the motion technique only. No code, copy, logos or images are reused.

## Capture caveats (read first)

- `animations` is empty (0 WAAPI entries). Every motion on this page is a CSS `transition` triggered by a class or state change. Timing comes from `transitions`, not from `animations`.
- `keyframes` has only four tiny opacity/translate `@keyframes` (`farewell-*`), used for a text swap on the intro. Not reusable as a motion pattern.
- `libraries`: none detected (no GSAP, Lenis, Three, Framer, Lottie). Scroll behaviour is plain JS plus class toggles (inferred).
- `hovers`: four entries, all colour or background changes on buttons and links. Nothing distinctive.
- The lens effect (component 2) is inferred from its `transitions` entries and one scroll frame. No hover frame was captured on the lens trigger, so the trigger is estimated.
- Intro frames (`intro-*ms.png`) are identical and show only the hero. Nothing visible changes during load, so no load-in effect is described.

---

## Component 1: Focus-dimmed scroll-spy list

**Name:** Focus-dimmed scroll-spy list
**Category:** scroll (content emphasis)

**What you see:**
- `scroll-05.png`: the "Your Spaces are now Profiles" item is at full strength. It has a vertical rule on its left and an expanded body. The three items below it ("Keep your tabs in the Sidebar", "Bring your Pinned Tabs and Favorites", "Folders come along, too") are dimmed to a pale grey.
- `scroll-06.png`: the "Folders come along, too" item is now the emphasised one. The rest are dimmed, and the product screenshot on the right has moved on to match.
- The list is a single column of stacked items. Only one item is "active" at a time.

**Trigger:** Scroll. The active item is the one that sits in the reading band of the viewport (inferred; the capture does not record the JS).

**What moves:**
- Inactive items: `opacity` goes to a low value (about 0.3 to 0.4, estimated from frame brightness). Active item: `opacity` to 1.
- Item padding: grows on the active item, so the block expands vertically (`padding`).
- Heading: `color` shifts from grey to near-black/white on the active item.
- A left rule (border) appears on the active item (visible in `scroll-05.png`).

**Timing (exact from `transitions`):**
- `article.feature`: `opacity` 0.3s `ease`; `padding` 0.45s `cubic-bezier(0.16, 1, 0.3, 1)`.
- `article.feature.is-active`: same values (opacity 0.3s ease, padding 0.45s expo-out).
- `h2.feature-title`: `color` 0.3s `ease`.
- Stagger: none. Each item transitions independently when its state changes.

**Technique:**
- Give each item a class. Toggle `is-active` from an IntersectionObserver with a centred `rootMargin` band (or a scroll listener that picks the item nearest a line).
- Put the transitions in CSS on the item and its heading.
- Keep one active item at a time so the list reads as a single focus point.

**Settings worth exposing:**
- Dim opacity (default 0.3)
- Active padding delta (default 0.45s expo-out)
- Focus band position (top third, centre, or custom `rootMargin`)
- Transition durations and easing
- Whether the left rule is shown, and its colour
- Whether to drive a linked visual (for example, swap a preview image when the active item changes)

**Vibe tags:** calm, minimal, premium

**Voice phrases:**
- "make the list items dim except the one I'm reading"
- "scroll-spy focus list"
- "highlight the section in view and fade the rest"
- "accordion-like focus as I scroll"

**Build difficulty:** medium (small JS for the observer; CSS does the motion).

---

## Component 2: Cursor-side lens with label tag

**Name:** Lens that opens into a side label
**Category:** hover / annotation

**What you see:**
- `scroll-05.png`: a small dark pill labelled "Profiles" sits to the right of the "Personal" profile switcher in a product screenshot. A thin dot-and-line connects the two. This is the end state of the effect (the tag has extended beside the lens).
- The lens itself is not captured in a frame. Its size and shape are only known from the transition list below.

**Trigger:** Hover over an element inside the product screenshot (inferred from the class names `lens.is-visible` and `lens-tag.is-beside`). Not captured as a hover pair.

**What moves:**
- The lens (`div.lens.is-visible`): `transform`, `width`, `height`, `border-radius`, `scale`, `opacity`. It grows to fit the hovered element and takes a rounded shape.
- The tag (`div.lens-tag.is-beside.is-visible`): `transform`, `width`, `opacity`. It slides out beside the lens and its width opens to show the label.
- The connecting line/dot is likely a pseudo-element or SVG on the tag (not in the capture; estimated).

**Timing (exact from `transitions`):**
- Lens: `transform` 0.22s `cubic-bezier(0.16, 1, 0.3, 1)`; `width` 0.22s same; `height` 0.22s same; `border-radius` 0.22s same; `scale` 0.18s same; `opacity` 0.12s `ease`.
- Tag: `transform` 0.22s `cubic-bezier(0.16, 1, 0.3, 1)`; `width` 0.2s same; `opacity` 0.12s `ease`.
- No stagger between lens and tag recorded; the tag appears to start with the lens (estimated).

**Technique:**
- Measure the target's bounding rect on pointer enter. Set the lens `left`, `top`, `width`, `height` to match (transitions handle the morph).
- Set `is-beside` on the tag and let its `width` and `transform` transition open it next to the lens.
- Use a fast opacity fade on exit (0.12s) so the lens does not linger.
- Use one expo-out curve for all geometry to keep the motion consistent.

**Settings worth exposing:**
- Geometry duration (default 0.22s) and easing
- Lens padding around the target
- Tag side (left or right) and gap
- Whether the connector line is drawn
- Exit duration (default 0.12s)

**Vibe tags:** techy, premium, minimal

**Voice phrases:**
- "make a magnifier lens follow the hover and show a label"
- "hover a UI element and get a callout tag beside it"
- "morphing highlight box with a label"
- "annotation callout on hover"

**Build difficulty:** medium (small JS to measure the target and set geometry; CSS transitions do the rest).

---

## Skipped (not distinctive enough)

- Scattered handwritten signatures fading in on scroll (`img.hero-signature`, opacity 0.7s ease). Plain fade with random positions. Frame: `scroll-03.png`.
- Sticky bottom bar sliding up after scroll (`footer.download-bar`, transform 0.4s expo-out). Common pattern. Frame: `scroll-04.png`.
- FAQ accordion (`grid-template-rows` 0.4s expo-out, chevron rotate). Standard accordion.
- Scalloped/wavy section edge between dark and white sections (`scroll-03.png`, `scroll-05.png`). Static graphic, not motion.
- Button and link colour changes (hovers 00 to 03). Colour only.
