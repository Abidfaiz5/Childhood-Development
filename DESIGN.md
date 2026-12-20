# Design system — Consultancy Brain (v2, Dec 2026)

Adapted from the "Finance Dashboard Workspace" pattern on 21st.dev
(https://21st.dev/@wrapcoders/components/finance-dashboard-workspace).
Replaces the earlier Google Stitch design. All tokens live in `css/style.css` (`:root`).

## Colours

| Token | Value | Use |
|---|---|---|
| `--bg` | `#f4f4f5` | Page canvas (zinc-100) |
| `--card` | `#ffffff` | Cards, sidebar |
| `--ink` | `#09090b` | Text, primary buttons, active nav/tab, dark highlight card |
| `--muted` | `#71717a` | Secondary text |
| `--line` | `#e4e4e7` | Borders, dividers |
| `--accent` | `#0f766e` | Clinic teal — positive numbers, links, "Confirmed" |
| `--bad` | `#b91c1c` | Losses, "To verify" |

Badge colours: Confirmed = teal, Directory = indigo, News report = pink,
To verify = red, Assumption = grey.

## Type

Inter (400–800), system-ui fallback. Page title 30px/800, card title 15.5px/700,
KPI value 26px/800 with tabular numbers, body 14px.

## Shape & layout

- Cards: 22px radius, 1px `--line` border, 20px padding.
- Buttons and inputs: 12px radius, 42px min height. Tabs and badges: full pill.
- Sidebar 264px fixed; becomes an off-canvas drawer under 768px with a menu button.
- Overview grid: 12 columns — 8 for charts, 4 for the dark AI advisor card.

## Rules

- One dark card per view at most (the AI advisor on Overview, the profit tile in Feasibility).
- No fake trends or sparklines: charts only show real published figures.
- Icons are inline SVG (`i[data-icon]` filled by `app.js`) — no icon fonts.
