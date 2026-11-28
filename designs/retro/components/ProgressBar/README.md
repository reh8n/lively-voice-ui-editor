# ProgressBar

A segmented, health-bar style meter. Fills whole segments only (default 10) so it reads like a game HUD.

- `value` and `max` (default 100); `label` shows above with a percentage.
- Tone: `mint` (default, health/success), `plum` (XP/progress), `sun` (loading), `cherry` (danger, e.g. low HP).
- Exposes `role="progressbar"` with aria values; give it a `label` so screen readers name it.
- When the value goes up, the newly lit segments switch on one frame apart, like a refilling health bar. Segments already lit stay still. Pass `animated={false}` to turn it off.
