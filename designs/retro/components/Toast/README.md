# Toast

A short message that drops in from above. Its pixel dot shows the tone: `plum` (info), `mint` (success), `sun` (warning), `cherry` (error).

- Put toasts in a `div.rt-toast-dock`, which pins them bottom-right.
- `duration` (ms) plus `onClose` dismisses on a timer; leave `duration` off for errors, so people have time to read them.
- Errors announce as `role="alert"`, everything else as `role="status"`.
- One sentence, no period needed for 2–3 word messages.
