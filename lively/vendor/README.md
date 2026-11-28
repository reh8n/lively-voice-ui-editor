# Vendored libraries

Some effects load a third-party library on demand with `import()` (ES modules) or a `<script>`
tag. They are served from here (`/lively/vendor/`) so the app works offline. When an effect file
is used on its own, away from this server, it falls back to the same version on jsDelivr.

| File | Library | Version | Licence | Used by |
|---|---|---|---|---|
| `three.module.js`, `three.core.js` | [three.js](https://github.com/mrdoob/three.js) | r187 (0.187.0) | MIT, see `three.LICENSE` | particle-disintegrate, hyperspace-tunnel, product-spin |
| `RoomEnvironment.js` | three.js addon (`examples/jsm/environments`), import rewritten to `./three.module.js` | r187 | MIT | product-spin |
| `matter.min.js` | [matter-js](https://github.com/liabru/matter-js) | 0.20.0 | MIT, see `matter.LICENSE` | click-momentum |

To update: `npm install -D three@<v> matter-js@<v>`, copy the files from `node_modules/`, and bump
the CDN fallback URL in each effect that uses them.

## Media

`../components/media/head.points` is the Lee Perry-Smith head scan by Infinite Realities
(CC BY 3.0, distributed with the three.js examples), resampled into 60,000 surface points by
`node tools/glb-to-points.mjs head.glb lively/components/media/head.points 60000`.
