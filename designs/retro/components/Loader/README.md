# Loader

Three pixel blocks that hop in turn, with a short uppercase label. Use for waits under ~10 seconds where you can't show progress; when you can measure progress, use ProgressBar.

- `label` defaults to "Loading". Keep it to 1–2 words ("SAVING", "NEXT LEVEL"); pass `label=""` to hide it (screen readers still hear "Loading").
- `tone`: `plum` (default), `mint` for saves and success-bound waits, `sun` for transitions.
- It announces itself with `role="status"`. Don't put more than one on screen.
