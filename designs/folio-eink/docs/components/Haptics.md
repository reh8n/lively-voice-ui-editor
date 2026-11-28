# Haptics

Seven short vibration patterns that make Folio feel like pressing real paper controls, played by `folio.js` and defined in the `haptic` tokens.

| Feel | Pattern (ms) | Plays on |
|---|---|---|
| tick | 8 | Toggles, checkboxes, tabs, toolbar segments, on/off buttons |
| press | 12 | Ordinary buttons |
| confirm | 10 · 60 · 18 | Primary buttons; a busy action finishing |
| turn | 6 · 30 · 6 | A page turn in the Reader |
| refresh | 4 · 24 · 4 · 24 · 4 | A full e-ink refresh |
| warn | 30 · 50 · 30 | Hold-to-confirm completing; errors |
| hold | 5 | Each quarter of a hold-to-confirm |

**How it works.** Load `dist/folio.js`. It listens for taps on Folio controls and plays the matching feel, so most screens need no code. To set the feel yourself, add `data-haptic="…"` to any element (or `none` to silence it), or call `Folio.haptic("confirm")` after something finishes.

**Where it's felt.** Android browsers use the Vibration API with the full pattern. iPhone Safari (iOS 18+) has no vibration API, so Folio toggles a hidden system switch to get one native tick, two for patterns with a second beat. Desktop browsers feel nothing. That's why every haptic is paired with a visual response (the tap flash, press, or a motion) and never carries meaning by itself.

**Rules**
- Haptics confirm what a person did. Never buzz for something they didn't do (incoming sync, timers, notifications).
- One haptic per action. A page turn plays `turn`, not `turn` plus `press`.
- Keep it light: nothing longer than 30ms per pulse, nothing that repeats except hold steps.
- Respect the person's choice. A Haptics switch in settings calls `Folio.haptics.set(false)`, which is remembered on that device. The system's own vibration settings always win.

API: `Folio.haptic(name)`, `Folio.patterns`, `Folio.haptics.enabled`, `Folio.haptics.set(on)`, `Folio.haptics.supported`. Every call also fires a `folio:haptic` event (with `name`, `pattern` and `enabled`), useful for showing feedback on desktop.
