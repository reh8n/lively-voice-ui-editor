# Handoff: Vortex liquid-glass UI for NISAR Surface Change

Branch: `vortex-liquid-glass` (3 commits on top of `main` @ 53c52c0).
Status: type-checks (`tsc -b`) and builds (`vite build`). Clicked through in headless
Chrome: hero intro, command dock, hero → workspace morph, every step tab, mobile width.
Live NISAR search, place search, map tiles and Google Fonts were blocked in the test
sandbox, so those were not exercised end to end.

## To ship
1. `npm install && npm run dev` and check the flow with network access:
   Locate → Search NISAR data → Scenes → Pairs → Load pair → Change → Explain.
2. `vercel dev` (not `npm run dev`) to exercise `/api/explain-change` (needs the Gemini key from `.env.example`).
3. Push `vortex-liquid-glass` and open a PR into `main`.

## What changed
| Area | Files |
|---|---|
| Theme tokens, liquid-glass CSS, keyframes, Leaflet dark styling | `src/index.css` |
| Glass surface + SVG refraction filter | `src/components/glass/Glass.tsx` |
| Cursor proximity → `--p` per glass element (liquid → frosted) | `src/hooks/useGlassProximity.ts` |
| Spring engine (frame-rate independent) | `src/hooks/useSprings.ts` |
| Globe hero + command dock | `src/components/Hero.tsx`, `public/globe.webp` |
| Step rail (liquid indicator) | `src/components/StepRail.tsx` |
| Sidebar that grows out of the clicked tab / hero panel | `src/components/MorphPanel.tsx` |
| Starfield + nebula backdrop | `src/components/Starfield.tsx` |
| Logo mark, step icons, step definitions | `VortexMark.tsx`, `StepIcon.tsx`, `src/lib/steps.ts` |
| Layout, per-step views, auto-advance | `src/App.tsx` |
| Dark CARTO basemap, zoom/scale bottom-right, AOI colour, fit padding for sidebar | `src/components/MapView.tsx` |
| `bg-white` → `bg-app-field`, rounder corners, section anchors | other `src/components/*.tsx` |

No changes to search, pairing, raster maths, change detection or the API function.

## Design rules to keep
- Palette: black `#000`, accent fill `#4F46E5` (6.3:1 with white text), text accent `#9DB8FF`,
  cyan `#7CC4FF`, violet `#9D74F0`. No orange.
- Fonts: Metamorphous for headings/buttons (`--font-display`), Sora for data text and numbers.
- Glass: never set `position` on `.lg` outside `@layer components`, or Tailwind's
  `absolute`/`fixed` stop working.
- Any new glass surface: wrap it in `<Glass>`; proximity behaviour is automatic.
- Respect `prefers-reduced-motion` (already global in `index.css`).

## Known gaps / ideas
- Map basemap: CARTO dark tiles need attribution (present) and are subject to CARTO's usage terms.
- The raster change colour ramp (`changeColour`) is untouched on purpose (scientific encoding).
- On phones the sidebar covers the lower ~55% of the map; a draggable bottom sheet would be nicer.
