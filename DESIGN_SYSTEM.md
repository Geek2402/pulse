# Pulse — Design System (Nocturne)

Real-time analytics for industrial sensor fleets. This document is the **single source of truth** for recreating Pulse pixel-perfectly in a production codebase. Every value below is exact — do not approximate.

The visual system is **Nocturne**: a quiet, compact dark control-room interface. Near-neutral blue-grey ground, Inter at medium weight, soft 8px radii, a single blurple accent used as line + glow rather than a flood. Contrast comes from tonal ramps, not saturation.

---

## 1. Foundations

### 1.1 Color tokens

Expose these as CSS variables (or the equivalent in your platform's theming layer). Names match the source.

| Token | Hex | Role |
|---|---|---|
| `--color-bg` | `#161826` | App ground (page background) |
| `--color-surface` | `#232532` | Cards, sidebar, panels, inputs |
| `--color-text` | `#e9e9ed` | Primary text |
| `--color-accent` | `#9184d9` | The blurple accent — lines, focus, active nav, primary outline |
| `--color-accent-2` | `#a7a1db` | Mono scheme — treat as same role as accent |
| `--color-divider` | `rgba(233,233,237,0.16)` | Hairline rules (`color-mix(#e9e9ed 16%, transparent)`) |

**Neutral ramp** (surfaces, borders, muted text):
`100 #f3f5fe` · `200 #e4e7f5` · `300 #cfd3e5` · `400 #b2b6ca` · `500 #9397ab` · `600 #75798c` · `700 #595d6c` · `800 #3f424d` · `900 #292b31`

**Accent ramp** (hovers, pressed, tints):
`100 #f5f4ff` · `200 #e7e5fe` · `300 #d2cefd` · `400 #b5abfc` · `500 #968ae0` · `600 #796cbf` · `700 #5d5294` · `800 #423a6a` · `900 #2b2741`

On this dark ground: dark steps (700–900) for tinted fills/hovers/subtle borders, 500 as base, light steps (100–300) for text on tints and pressed states. Never pure black or pure white.

### 1.2 Semantic status colors (Pulse-specific)

These are **not** in the base Nocturne system — they were added for Pulse's 4 unambiguous sensor states plus replay mode. They are harmonized with the palette. Use exactly these:

| State | Hex | Meaning |
|---|---|---|
| `--st-nominal` | `#4fbf93` | In range / healthy / connected / resolved |
| `--st-warning` | `#e3b35a` | Above warning threshold |
| `--st-critical` | `#ec6a5c` | Above critical threshold |
| `--st-offline` | `#6b6f82` | No signal / disconnected |
| `--st-replay` | `#9184d9` | Historical replay mode (= accent, never confused with an alarm state) |

Status usage pattern: a card/badge sets a local `--sc` var to the state color, and all its accents (icon, dot, ring, value color on critical) read from `--sc`.

- **Badge**: `background: color-mix(in srgb, var(--sc) 18%, transparent); color: var(--sc)` — pill, 6px dot in `--sc`.
- **Critical card**: `box-shadow: inset 0 0 0 1px var(--sc), 0 0 26px -8px var(--sc)` (ring + halo); the big value turns `--sc`.
- **Warning card**: `box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--sc) 55%, transparent), var(--shadow-sm)`.
- **Offline card**: `opacity: 0.5`, sparkline is a dashed flat line.

### 1.3 Typography

- **UI font**: `Inter` (400/500/600/700), `system-ui` fallback. Headings use weight **500** — never bolder.
- **Numeric/data font**: `IBM Plex Mono` (400/500/600), `font-variant-numeric: tabular-nums`. Used for **every measured value, timestamp, threshold, count** so digits align. This is essential to the control-room feel.

Type scale (from Nocturne): h1 42 / h2 32 / h3 25 / h4 20 / h5 16 / h6 13px (h6 uppercase, letter-spacing .08em). Body 15px / line-height 1.55. Headings line-height 1.12, letter-spacing −0.015em.

Pulse screen-title pattern: a 10px uppercase accent kicker (letter-spacing .14em) above a 20px heading.

### 1.4 Spacing scale

Density 0.70× is baked in. Use these, not raw px:
`--space-1 2.8` · `--space-2 5.6` · `--space-3 8.4` · `--space-4 11.2` · `--space-6 16.8` · `--space-8 22.4` (px).

### 1.5 Radius

`--radius-sm 4px` · `--radius-md 8px` · `--radius-lg 14px`. Cards and controls use `md`. Status badges are pills (20px).

### 1.6 Elevation

- `--shadow-sm`: `0 0 0 1px #3f424d`
- `--shadow-md`: `0 0 0 1px #595d6c, 0 6px 18px rgba(0,0,0,0.55)`
- `--shadow-lg`: `0 0 0 1px #9397ab, 0 16px 40px rgba(0,0,0,0.65)`

On a dark ground, elevation is an edge + ambient darkness — do not stack heavy drop shadows.

### 1.7 Edges / rules

Nocturne rules **fade to transparent at their ends** over 48px a side rather than stopping cleanly. Header bottom border pattern:
`background: linear-gradient(to right, transparent, var(--color-divider), transparent) no-repeat bottom / 100% 1px`.

### 1.8 Icons

Line icons at stroke-width 1.5–1.6, `stroke-linecap/linejoin: round`, 18px in-UI. (Prototype uses inline SVGs equivalent to Phosphor/Lucide-style line icons.) Sensor-type icons: thermometer (temperature), gauge (pressure), activity-wave (vibration), droplet (humidity), waves (flow), lightning bolt (current).

### 1.9 Interaction states

- Hover: subtle tint `color-mix(in srgb, var(--color-text) 6%, transparent)`.
- **Focus-visible**: `outline: 2px solid var(--color-accent); outline-offset: 2px` — never the browser default.
- Primary button is an **accent outline on transparent**, never a solid fill.
- Disabled: 45% opacity.
- Links: `color: var(--color-accent)`.

---

## 2. Components

All built on `var(--*)` tokens. Base classes come from the Nocturne stylesheet (`.btn` + `.btn-primary/-secondary/-ghost/-icon`, `.tag` + `.tag-accent/-neutral/-outline`, `.field`+`label`+`.input`, `.radio`+`.dot`, `.seg`+`.seg-opt`, `.card`, `.table`, `.dialog-backdrop`+`.dialog`). Pulse adds:

- **Sensor card** — icon + name + location, big mono value + unit, sparkline (canvas), status badge, relative timestamp. Fills `--color-surface`, `--radius-md`, `--shadow-sm`. Status treatments per §1.2. Whole card is a link to Sensor Detail.
- **Status badge** — pill, `--sc`-tinted, 6px leading dot.
- **WebSocket indicator** — pulsing dot + label; nominal = "connected", warning = "reconnecting…", critical = "disconnected". The dot's glow is `box-shadow: 0 0 0 4px color-mix(in srgb, var(--sc) 22%, transparent)`, opacity blinks each tick (JS-driven, NOT a perpetual CSS animation).
- **Mode toggle** (Detail) — segmented Real-time / Replay; active Real-time tints nominal-green, active Replay tints accent.
- **Sparkline / time-series chart** — HTML `<canvas>`, drawn per §3.
- **Language toggle** — FR/EN segmented control; active option accent-tinted.

---

## 3. The time-series chart (Sensor Detail) — behavior spec

Recreate faithfully; this is the most complex piece.

- **Canvas** 2D, DPR-aware (multiply width/height by `devicePixelRatio`).
- **Two modes**:
  - *Real-time*: right edge = now; new sample every ~1s; window auto-scrolls; span picker 30 min / 1 h / 3 h / 6 h; a vertical accent "now" line with a dot at the latest value.
  - *Replay*: free range; **mouse wheel = zoom** (centered on cursor, clamp 5 min–24 h), **drag = pan**; datetime-local range inputs + quick 1 h / 6 h / 24 h buttons.
- **Threshold overlays**: dashed horizontal lines at warning (`--st-warning`) and critical (`--st-critical`), each labelled.
- **Breach coloring**: each line segment is colored critical/warning/neutral by the max of its two endpoints.
- **Area fill**: accent at 10% alpha under the line.
- **Hover**: crosshair + nearest-point dot + tooltip (mono value + time).
- **Alert markers**: small triangles along the x-axis at each threshold-crossing event; the alert feed below is clickable → switches to Replay centered on that event (±30 min).
- **Stats row**: Current / Min / Max / Average over the visible window (mono).
- **Loading state**: a "Loading chart…" overlay for ~450ms before first paint. **Empty state**: "No data in the selected range".

**Performance note (important):** the prototype's live loop is throttled to 1s and **auto-idles after ~4s of no user interaction** (clears its interval, resumes on pointer/scroll/focus/visibility). Do not run perpetual `requestAnimationFrame`/CSS animations — they prevent the page from ever going idle. Pause work when the tab is hidden or the view is off-screen (`IntersectionObserver` + `visibilitychange`).

---

## 4. App shell

- **Sidebar** 216px, `--color-surface`, fixed. Brand (logo mark + "Pulse" wordmark) → nav items (Overview, Sensors, Alerts [with critical count badge], Thresholds, Settings) → footer (language toggle + version string). Active item: accent-tinted background + accent text.
- **Main**: sticky header (kicker + title + inline meta + right-aligned controls, fade-ended bottom rule), then scrolling content at `--space-6` padding.
- **Target viewport**: large desktop / control-room wall, **1920×1080+**. Design height reference 980px content area. Dense but breathable — 4-column sensor grid at this width.

---

## 5. Data model (prototype seed)

Sensor: `{ id, name, location, type, unit, value, base, warn, crit, step, decimals, offline? }`.
Types & units: temperature °C, pressure bar, vibration mm/s, humidity %HR, flow m³/h, current A.
Status derivation: `offline` → `value >= crit` critical → `value >= warn` warning → else nominal.
Live simulation: `v += (base − v)*0.05 + random(−step/2, step/2)`; occasional spikes.

---

## 6. Bilingual (FR/EN)

Default **French**; English via a persistent toggle (localStorage key `pulse-lang`, shared across screens). In the prototype this is a DOM text-walk translation layer (`pulse-i18n.js`) — **in production, use your framework's i18n** (react-i18next, vue-i18n, etc.) with the same string set. Never translate proper nouns (sensor names), numbers, or units. The full FR→EN dictionary is in `pulse-i18n.js` in this bundle — reuse it as your message catalog.

---

## 7. Assets

In `assets/`: `logo-mark.svg` (ring + dot), `logo-wordmark.svg` (mark + "Pulse"), `favicon.svg`, and raster favicons `favicon-16/32/48/180/512.png` (180 = apple-touch, 512 = PWA/maskable). Mark geometry: outer ring stroke ≈ accent, inner filled dot ≈ 0.37× the ring radius, both `--color-accent` on transparent (favicons on `--color-bg` rounded tile).
