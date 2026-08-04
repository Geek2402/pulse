# Pulse — Real-time Industrial Sensor Dashboard

Pulse is a **real-time analytics interface for fleets of industrial sensors** — temperature, pressure, vibration, humidity, flow and current probes spread across a plant. It streams live readings, replays history, raises threshold alerts, and lets an operator manage the fleet, tune warning/critical limits, and drill into any single sensor's time-series.

This repository is a **portfolio / demonstration project**, and an important thing to understand up front: **there is no backend.** The UI is fully built, but every value you see is **simulated client-side** — a small in-browser engine seeds a fleet, walks each reading with a mean-reverting random model, and ticks it forward on a timer. Nothing is fetched, nothing is persisted; reloading the page reseeds the world. The simulation is deliberately isolated behind a couple of small modules so that wiring a real streaming backend later is a localized change, not a rewrite.

It is a **Next.js 16** app, TypeScript-strict, dark-only, and **fully bilingual (FR/EN)** — including the sensor names and locations, not just the chrome.

---

## 1. What the app does

Seven screens, each a real App Router route (no client-side view switching):

| Route | Screen | What it shows |
|---|---|---|
| `/` | **Overview / Dashboard** | The whole fleet at a glance: a responsive grid of live sensor cards (value + sparkline + status), quick status filters (all / alerts / active / inactive), a type filter, and a WebSocket-style connection indicator that blinks with each tick. |
| `/sensors` | **Inventory** | A dense management table of every sensor — type, location, current reading, thresholds, status — for scanning and managing the fleet. |
| `/sensors/[id]` | **Sensor Detail** | The deep view: a DPR-aware `<canvas>` time-series chart with a **Real-time / Replay** toggle, threshold overlays, breach coloring, hover tooltip, wheel-zoom + drag/scroll pan in replay, clickable alert markers, range stats and an alert feed. Statically generated for every seeded sensor. |
| `/alerts` | **Alert center** | A filterable table of active and historical threshold breaches (scope active/all, severity, sensor), with an "all clear" empty state. |
| `/thresholds` | **Thresholds** | Per-sensor warning/critical configuration with a visual gauge (nominal/warning/critical zones + usual-range band + current marker), a hover readout, inline validation, and a "save" that persists to the in-memory seed. |
| `/settings` | **Settings** | Units, refresh strategy (live vs polling interval), alert sounds and browser notifications, with a transient auto-save confirmation. |
| `/onboarding` | **Empty / first-run** | A shell-less first-run screen for the "no sensors yet" state. |

`/sensors/[id]` is pre-rendered (SSG) for every sensor in the seed fleet via `generateStaticParams`.

---

## 2. The simulation (there is no backend)

All "data" is generated and animated in the browser. Three modules own it:

- **[`lib/sensors.ts`](./lib/sensors.ts)** — `SEED_SENSORS`, the 12-sensor fleet (bilingual names/locations, per-sensor base value, step, warning/critical thresholds, decimals, offline flag). Plus the model: `nextValue()` advances a reading with a **mean-reverting random walk** (it drifts back toward the sensor's base and occasionally spikes past a threshold), `seedHistory()` builds an initial sparkline series, and `cloneSeed()` hands each screen its own mutable copy.
- **[`lib/mock-data.ts`](./lib/mock-data.ts)** — the static seeds for the non-streaming screens: `ALERTS_SEED`, `INVENTORY_SEED`, `THRESHOLD_CONFIGS` (each linked to its sensor by `id`), and `SENSOR_TYPE_ORDER`.
- **[`lib/use-live-stream.ts`](./lib/use-live-stream.ts)** — the shared live loop. A **~1s `setInterval` tick** that **auto-idles after ~4s of no interaction** and **pauses on a hidden tab**, resuming on interaction / focus / visibility. This is the seam a real backend would plug into: point this hook at a WebSocket and keep the idle behaviour.

> **Design note — no perpetual animation.** The app never runs a permanent `requestAnimationFrame` or infinite CSS animation; the live loop is allowed to go idle so an unattended tab stops doing work. Any streaming UI added later must respect that contract.

### The chart

The Sensor Detail chart ([`components/sensor/sensor-detail-content.tsx`](./components/sensor/sensor-detail-content.tsx)) is a hand-rolled, DPR-aware `<canvas>` renderer, not a charting library. Mutable chart state (points, view window, hover, drag) lives in a single ref; `draw()` / `updateStats()` are rebuilt each render and reached from imperative pointer/wheel handlers through refs synced in a layout effect. In **Replay** mode you can wheel-zoom, drag-pan, and horizontally scroll (trackpad two-finger or Shift+wheel) to pan the window; clicking an alert in the feed re-centres the view on it.

---

## 3. Tech stack

| Layer | Choice |
|---|---|
| Framework | **Next.js 16** (App Router, `app/` directory) |
| Language | **TypeScript**, strict mode (with the **React Compiler** babel plugin enabled) |
| Runtime | **React 19** |
| Styling | **Tailwind CSS v4** + **shadcn/ui** (Radix primitives) — tokens defined in [`app/globals.css`](./app/globals.css) |
| Icons | **Hand-authored inline SVGs** in [`components/ui/icons.tsx`](./components/ui/icons.tsx) (exact paths from the design reference — not an icon font) |
| Fonts | **Inter** (UI) + **IBM Plex Mono** (all data/values/timestamps), via `next/font/google` |
| Theme | **Dark only** — `class="dark"` hardcoded on `<html>`, no toggle |
| State | No state-management library — local `useState`/`useRef` plus one React context (`LanguageProvider`) |

There is **no data layer, no HTTP client, no forms/validation library** — because there is no server to talk to. All "persistence" is in-memory mutation of the seed objects for the lifetime of the tab.

---

## 4. Getting started

### Prerequisites
- **Node.js 20+**

### Setup
```bash
npm install
```
No `.env` file is needed — there is no backend URL or secret to configure.

### Run
```bash
npm run dev     # dev server — http://localhost:3000
npm run build   # production build (runs TypeScript + static generation)
npm run start   # serve the production build
npm run lint    # eslint
```

Open [http://localhost:3000](http://localhost:3000). Every screen works immediately against the simulated fleet.

---

## 5. Project architecture

```
app/
  layout.tsx            → fonts, <html class="dark">, metadata + favicons, wraps <Providers>
  providers.tsx         → LanguageProvider (client) — useLanguage(), default FR, localStorage "pulse-lang"
  globals.css           → the design-token layer + component classes
  page.tsx              → Dashboard (/)
  sensors/page.tsx      → Inventory ; sensors/[id]/page.tsx → Sensor Detail (SSG)
  alerts | thresholds | settings | onboarding /page.tsx  → thin wrappers over their *-content

components/
  shell/                → sidebar, app-header, app-shell (AppShell + AppContent),
                          header-actions-menu (mobile "donut" overflow), nav config
  dashboard/ sensor/ alerts/ thresholds/ inventory/ onboarding/ settings/
                        → one *-content.tsx per screen (the client screen body)
  providers/            → language-provider (re-export of app/providers)
  ui/                   → design-system primitives: button, select, icons, kicker,
                          status-badge, ws-indicator, mode-toggle, segmented, stat-box,
                          tag, dialog, lang-toggle

lib/
  types.ts              → Lang, Localized, Sensor, Alert, InventoryRow, ThresholdConfig, enums
  dictionaries/         → fr.ts / en.ts (UI copy) + dictionary.ts (DICT + getDict(lang))
  status.ts             → statusOf(), statusLabel(), activeAlertCount(), status tokens
  format.ts             → fmt(), localized(), relative time, fmtTime/DateTime, toDatetimeLocal
  sensors.ts            → SEED_SENSORS + simulation (nextValue, seedHistory, cloneSeed)
  mock-data.ts          → ALERTS_SEED, INVENTORY_SEED, THRESHOLD_CONFIGS, SENSOR_TYPE_ORDER
  use-live-stream.ts    → the 1s live tick hook (auto-idle + visibility pause)
  utils.ts              → cn()

paths.ts                → typed registry of every route
```

Every screen is a **Client Component** (`"use client"`) because of the live canvas + local state; the `lib/` layer stays pure and the route `page.tsx` files stay thin.

---

## 6. Cross-cutting systems

### Routing — [`paths.ts`](./paths.ts)
A typed `paths` object centralises **every** route (`paths.overview`, `paths.sensors`, `paths.sensorDetail(id)`, `paths.thresholds`…). Every `<Link href>`, `router.push`, and redirect references `paths` — never a hardcoded route string. Keep it in sync with every route change.

### Bilingual UI (FR/EN)
The **entire UI is bilingual, including sensor names and locations** — those are stored as `Localized { fr, en }` and resolved with `localized(value, lang)`. **Only numbers and units are never translated.**

- All static copy lives in [`lib/dictionaries/fr.ts`](./lib/dictionaries/fr.ts) / [`en.ts`](./lib/dictionaries/en.ts), nested by section (`shell`, `dashboard`, `detail`, `alerts`, `thresholds`, `inventory`, `onboarding`, `settings`, `common`, `sensorTypes`). `fr` is the source; `en: typeof fr` guarantees the shapes match.
- Read copy via `const { lang } = useLanguage(); const t = getDict(lang)`, then `t.section.key`.
- Language state lives in `app/providers.tsx` (`LanguageProvider`), persisted to `localStorage` under **`pulse-lang`**, default **`fr`**. The FR/EN pill ([`components/ui/lang-toggle.tsx`](./components/ui/lang-toggle.tsx)) sits in the sidebar footer.

### Design system (Nocturne, dark-only)
Everything visual comes from tokens defined once in [`app/globals.css`](./app/globals.css) and consumed as Tailwind classes — never hardcode a hex/px a token already carries.

- **Surfaces / accent:** a deep `--color-bg`, raised `--color-surface`, a blurple `--color-accent` (used as line/glow, never a flood), plus neutral/accent ramps.
- **Status tokens:** `--st-nominal` (green), `--st-warning` (amber), `--st-critical` (red), `--st-offline`, `--st-replay` (= accent). The status pattern is data-driven: set `data-status="nominal|warning|critical|offline|replay"` on an element and its children read `var(--sc)` for icon/dot/ring/value colour.
- **shadcn semantic variables** (`--background`, `--card`, `--primary`, `--border`, `--ring`…) are remapped onto the palette so shadcn/Radix primitives inherit the look.
- **Type:** Inter for all UI text (headings max weight 500); **IBM Plex Mono via `.font-mono` for every measured value, timestamp, threshold and count** (adds `tabular-nums`).
- **Buttons** are accent-outline-on-transparent (primary is never a solid fill); component classes like `.sensor-card`, `.input`, `.table`, `.switch`, `.radio`, `.tag` live under `@layer components`.

### Layout & responsiveness
- **App shell:** a fixed 216px `Sidebar` beside a fluid `<main>`; at `lg`+ the sidebar is static, below `lg` it collapses into an off-canvas drawer. Screens render their own `AppHeader` (kicker + title + optional meta + right actions) then `AppContent` (the scrolling region). Onboarding is full-screen with no shell.
- **The mobile "donut":** on tablet/mobile, header actions collapse into a kebab overflow menu ([`header-actions-menu.tsx`](./components/shell/header-actions-menu.tsx)) and render inline only at `lg`+.
- Grids and stat rows are breakpoint-responsive (e.g. the dashboard grid goes 1 → 3 → 4 columns; the detail stats row 1 → 3 → 5). Data tables use the design's semantic `.table` component.

---

## 7. Conventions when extending the code

- **Routes:** always reference [`paths.ts`](./paths.ts), never a hardcoded string, in any `<Link href>` / `router.push` / redirect.
- **Bilingual is not optional:** all user-facing copy via `getDict(lang)`; localized data (`{ fr, en }`) via `localized()`. Never translate numbers or units, never hardcode a user-facing string in a component.
- **Monospace for all data:** values, timestamps, thresholds and counts use `.font-mono`.
- **Tokens only:** take colours/spacing/radius/shadow from `globals.css` variables; never hardcode a value a token carries.
- **Real routes over client-side view switching:** use `<Link>` and App Router segments.
- **Dark only:** `class="dark"` is fixed on `<html>`.
- **No perpetual animation:** respect the live-loop idle contract (`lib/use-live-stream.ts`) — no permanent `requestAnimationFrame` / infinite CSS animation.
- **JSDoc** on every function and exported member, in English.

---

## 8. Notes & limitations

- **No backend, by design.** This is a static, front-end-only demo. Every reading, alert and threshold is simulated in the browser; there is no API, no database, no auth. Edits (e.g. saving a threshold) mutate in-memory seed data and are lost on reload.
- **Wiring a real backend later is localized.** The live loop (`use-live-stream.ts`) and the seed/model (`sensors.ts`, `mock-data.ts`) are the seams — replace the tick source with a socket and swap the seeds for fetched data; the screens, routing, i18n and design system stay put.
- **The chart is bespoke.** The canvas renderer intentionally avoids a charting dependency so it can match the design pixel-for-pixel and stay in the idle-loop contract; extend `draw()` rather than dropping in a library.