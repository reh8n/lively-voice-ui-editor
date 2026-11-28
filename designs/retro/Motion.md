# Motion

Retro motion moves like a sprite, not a slide deck. Things jump between frames instead of easing, move in whole pixels, and finish fast.

## Principles

1. **Frames, not curves.** Every animation is a run of discrete keyframes held with `steps(1)`. One frame is `--rt-frame` (80ms, about 12fps). No `ease`, no `cubic-bezier`, no spring physics.
2. **Whole pixels.** Moves are multiples of 4px (`space-1`). Scale pops overshoot by one step (1.06) and settle; nothing wobbles.
3. **Short.** Feedback lands in 2–4 frames (160–320ms); reveals take 8 (640ms). Nothing that blocks input runs longer than that.
4. **Motion means something.** Pop = new thing. Drop = arrived. Shake = no. Flash = hurt or removed. Bounce and float = pick me up. Blink = waiting for you. Don't use these for decoration.
5. **One loop per view.** A bouncing coin *or* a blinking prompt, not both.

## Timing tokens

These live as CSS custom properties in `components/bundle.css`:

| variable | value | frames | for |
| --- | --- | --- | --- |
| `--rt-frame` | 80ms | 1 | button press, segment stagger |
| `--rt-dur-fast` | 160ms | 2 | toggles, segment switch-on |
| `--rt-dur-base` | 320ms | 4 | pop, shake, bubble entrance |
| `--rt-dur-slow` | 640ms | 8 | wipe reveals, coin bounce |
| `--rt-dur-idle` | 1280ms | 16 | idle float |
| `--rt-step` | `steps(1, end)` | | the only timing function |

## The animation set

Use them through the `Animate` component or the classes `rt-anim rt-anim-<type>`: `pop`, `drop`, `wipe`, `shake`, `flash`, `bounce`, `float`, `blink`.

The components already move on their own:
- **Button:** snaps 4px onto its shadow when pressed.
- **Input:** shakes once when an error appears.
- **ProgressBar:** new segments light up one frame apart.
- **Bubble:** pops in from its tail and can type out its message (`typing`).
- **Badge:** can blink for attention (`blink`).
- **Loader:** three blocks hop in turn.

## Accessibility

- Under `prefers-reduced-motion: reduce` every animation and transition is switched off and content shows in its final state. The typewriter shows the whole message at once.
- Blinking stops on its own after 4.8s (WCAG 2.2.2). Only a typing cursor may blink indefinitely.
- No `flash` faster than 3 times a second across a large area. The built-in flash is 3 blinks on a small element.
