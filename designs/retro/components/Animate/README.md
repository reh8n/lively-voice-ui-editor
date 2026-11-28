# Animate

Wraps any element in one of the system's sprite-timed animations: discrete 80ms frames, 4px moves, no easing.

| type | plays | use for |
| --- | --- | --- |
| `pop` | once, 4 frames | something appearing: a reward, a toast, a new item |
| `drop` | once, 5 frames | something landing from above: score popups, notifications |
| `wipe` | once, 8 frames | revealing a panel or section left-to-right |
| `shake` | once, 4 frames | "no": a wrong answer or a rejected action |
| `flash` | once, 6 frames | taking damage, or something being removed |
| `bounce` | loop, 8 frames | a collectible or a "look here" item (coin bob) |
| `float` | loop, 16 frames | idle drift on an item waiting to be picked up |
| `blink` | 6 blinks (4.8s); `loop` for cursors only | "PRESS START" prompts, typing cursors |

- One-shot animations play on mount. Change `replayKey` to play them again; to repeat forever pass `loop`.
- `delay` and `duration` are in ms. Keep them multiples of 80 so everything stays on the frame grid.
- `as="div"` makes the wrapper a block, which is what you want around full-width cards.
- Use at most one looping animation per view. Under `prefers-reduced-motion` every animation is switched off and content shows in its final state.
