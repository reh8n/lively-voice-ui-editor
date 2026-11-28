# Button

Understated, pen-outlined buttons that answer every tap twice: an e-ink flash you can see and a haptic you can feel. One primary per view.

**Variants**
- **Primary** (`fo-btn--primary`): ink-900 fill, on-ink text. The single most important action on the page.
- **Outline** (`fo-btn`): stroke-pen border in graphite-400. The default.
- **Quiet** (`fo-btn--quiet`): an underlined word, for Cancel and secondary links.
- **Danger** (`fo-btn--danger`): oxide text and border. Anything that can't be undone uses **hold to confirm** instead of a click.
- **Disabled**: dashed border, ink-500 text, like a step pencilled in but not yet available.

**Sizes:** `fo-btn--sm` (compact rows, toolbars), default, `fo-btn--lg` (one call to action on an empty page), and `fo-btn--block` for full width on phones.

**Icons:** 16px line icons at stroke-pen, before the label. **Icon only** (`fo-icon-btn`): 36px with a 44px touch target. It always has an `aria-label`. Use it only for universal actions (search, share, more, bookmark).

**On/off** (`aria-pressed`): Bookmark-style buttons press into the paper (paper-200 with shadow-press) and the icon fills in.

**Toolbar** (`fo-seg`): one choice from a few, like pen / pencil / highlighter. The selected segment is ink-900; `role="radiogroup"` and `role="radio"`.

**Busy** (`aria-busy="true"`): the icon becomes a small scribble and the label says what is happening ("Syncing…"). When it finishes, play the confirm haptic.

**Hold to confirm** (`data-hold="1200"`): a nib line fills along the bottom while the button is held, with a soft haptic tick each quarter. On completion it turns oxide, plays the warn haptic and fires `folio:held`. Letting go early cancels it. Space and Enter can be held too.

## Feedback

- **Press:** sinks 1px, sunk ground and shadow-press (dur-press).
- **Tap flash:** for 140ms after a click the control inverts (ink ground, paper text; a primary goes paper), the way an e-ink reader acknowledges a tap. Added by `folio.js`.
- **Haptics:** played automatically by `folio.js`. Ordinary buttons get `press`, primary `confirm`, danger `warn`, on/off and toolbar `tick`. Override with `data-haptic="tick|press|confirm|turn|refresh|warn|none"`. See Haptics.
- **Focus:** a stroke-nib ring in ink-900, offset 2px.

Labels are ui-label, sentence case, verb first. The consumer provides labels, handlers and `folio:held` listeners, and loads `dist/folio.js` for the flash and haptics.
