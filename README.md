# Childhood Development Centre — Consultancy Brain (Phase 1)

AI Consultancy Brain for planning, feasibility modelling, and establishing a
specialized pediatric intervention and neurodevelopmental therapy centre in
Faisalabad, Punjab (then the rest of Punjab).

## Structure

```
index.html      — dashboard shell (sidebar, tabs, overview + AI advisor card)
css/style.css   — plain CSS design system (no framework, no CDN)
js/app.js       — Faisalabad data, module views, feasibility calculator, live chat, report
tests/          — unit + browser tests
```

Design: adapted from the "Finance Dashboard Workspace" pattern on 21st.dev
(https://21st.dev/@wrapcoders/components/finance-dashboard-workspace) —
light zinc canvas, white rounded cards, black pill actions, tab row and one
dark highlight card (the AI advisor). Icons are inline SVG.

## How it works

- **Overview (Home)** — KPIs, Faisalabad fee benchmark chart, providers by
  area, feasibility snapshot, and the AI advisor. The chat talks to the live
  n8n webhook (`https://n8n.urdubazars.com/webhook/consultancy-demo-chat`,
  Groq). On failure it shows an honest connection error — never a fake reply.
- **Market Research** — Faisalabad Census 2023 figures, directory fee ranges,
  ECDI by province, Faisalabad and Pakistan context.
- **Competitors** — 10 mapped Faisalabad providers (centres, clinics, public
  programmes) with services, listed fees and verification badges.
- **Feasibility** — calculator (Lean / Standard / Package presets, sliders).
- **Location** — 6 Faisalabad areas; Madina Town recommended first (hypothesis).
- **Services** — 12-service blueprint with the clinical boundary.
- **Reports** — downloadable report, revenue lines and the full source list.

## Data rules

- Every figure carries its verification badge (Confirmed / Directory /
  News report / To verify / Assumption). To-verify figures are never shown
  as confirmed prices.
- Research date: 20 Dec 2026. Sources are public websites, directories
  (Marham, Oladoc) and news only — no site visits or calls yet.
- Rent, salaries and other costs in the calculator are assumptions.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

## Tests

```bash
node tests/unit_calc.js js/app.js     # calculator + data checks
python3 tests/e2e.py .                # browser tests (Playwright); chat webhook is mocked
```

## Deploy

Static files only — host on any static host (GitHub Pages, or the project
server's storefront folder). The chat calls the n8n webhook directly from
the visitor's browser, so the backend stays on the project server.
