# NISAR Surface Change Monitored Prototype

*Dancing with the SARs — NASA Space Apps Challenge 2026*

A React/TypeScript web application for global SAR surface-change monitoring using NASA NISAR data.

---

## Key Capabilities & Architecture

* **Global Discovery:** Search locations worldwide (Nominatim), draw an Area of Interest (AOI), and query the public ASF search service (`api.daac.asf.alaska.edu`) for live **NISAR L2 GCOV** granules.
* **Compatible Pairing:** Automatically pairs scenes matching sensor band, orbit, track, frame, polarization, and processing maturity (12-day repeat cycles).
* **Before / After / Change Viewer:** Compares public browse quicklooks georeferenced via KML quads. Computes pixel-level difference layers (`after − before`) and summary statistics deterministically in the browser.
* **AI Change Explainer:** Serverless Vercel function (`/api/explain-change`) using Gemini to generate structured, evidence-based interpretations (`observedSignal`, `possibleIndication`, `limitations`) from metadata and statistics alone—never raw imagery.
* **Calibrated Processing:** Optional Python script (`prepare_nisar_gcov.py`) supporting NASA Harmony subsetting or lazy HDF5 range requests for calibrated dB GeoTIFF generation.

---

## Project Structure

```text
project/
├── public/data/               # Prepared example dataset (Tonj wetlands, South Sudan)
├── src/
│   ├── components/            # MapView, SearchPanel, ResultsPanel, ControlPanel, ObservationInfo
│   ├── lib/                   # aoi, geocode, discovery, pairing, raster, changeDetection, data
│   └── App.tsx
├── api/                       # Vercel serverless function (Gemini integration)
├── scripts/                   # GCOV/quicklook preparation scripts & smoke tests
└── package.json

```

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

```

---

## Interface — Vortex liquid glass

The UI uses the Vortex design system: a deep-space theme (black, starfield, indigo/violet nebula), liquid-glass surfaces and spring motion.

* **Globe hero (`src/components/Hero.tsx`):** the globe floats in, then sinks into a horizon while the command dock appears. Its five commands (**Locate, Scenes, Pairs, Change, Explain**) are the app's workflow steps. Pressing one grows a glass panel out of the button, which then morphs into the workspace sidebar on that step. **Globe** in the header goes back.
* **Liquid glass (`src/components/glass/Glass.tsx`, `src/hooks/useGlassProximity.ts`):** with no cursor nearby, glass is clear and rippling. Within ~170 px it partly frosts, and with the cursor on it, it becomes full frosted glass. Tune the levels with the `--lg-*` variables in `src/index.css`.
* **Step navigation (`src/components/StepRail.tsx`, `src/components/MorphPanel.tsx`):** each step tab in the header has a liquid indicator; clicking one makes the glass sidebar grow out of that tab into place with the step's view. The app also moves forward on its own: search start → Scenes, results with pairs → Pairs, pair loaded → Change.
* **Springs (`src/hooks/useSprings.ts`):** a small spring engine used by the hero, the dock and the step rail.
* **Type:** Metamorphous for headings and buttons; Sora for data text and numbers.
* **Map:** CARTO dark basemap (© OpenStreetMap contributors © CARTO).
