# UI kit — Market Signal Research (internal web app)

A click-through recreation of the research platform: the only product surface in this
system. Local/internal tool, no auth, single operator.

Open `index.html`. Everything is fake data in `data.jsx`; nothing calls a backend.

## Screens

| File | Surface | Notes |
| --- | --- | --- |
| `AppShell.jsx` | Header, nav, page heading, toast dock | Sticky white header on the blueprint grid |
| `DashboardScreen.jsx` | Dataset search + results table + profile chart + executive metrics | The default view; mirrors the reference screenshot's three-panel composition |
| `AddSourceScreen.jsx` | Source submission form + job queue + pipeline stages | Confirm step uses `Dialog`; success pushes a `Toast` |
| `CompanyScreen.jsx` | Company detail: events / sources / causes tabs, confidence, review flags | Reached by clicking a row on the dashboard |
| `SourceScreen.jsx` | Transcript vs extracted JSON side by side + AI analyst chat | The chat is interactive: chips and the composer append turns |

## Flow to try

1. Dataset → type in Query, filter Outcome → click **Halcyon Freight**
2. Company → **Sources** tab → click source #482
3. Source → click a suggestion chip or type in the composer → analyst turn appends, toast fires
4. Header → **Ingest** → paste a URL → **Queue scrape** → confirm → returns to Dataset with a toast

## Fidelity notes

Composition, type, panel treatment and the chart style come from
`assets/reference-dashboard.png`. No production code or Figma file was supplied, so
anything not visible in that screenshot (settings, empty states, export screen) is
built from the documented foundations rather than copied — treat those as proposals.
