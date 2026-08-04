import type { Alert, InventoryRow, Localized, ThresholdConfig } from "./types";

/** Shorthand for building a bilingual value. */
const L = (fr: string, en: string): Localized => ({ fr, en });

const MIN = 60_000;
const HOUR = 3_600_000;
/** Fixed reference "now" so relative labels stay stable across renders. */
const NOW = Date.now();

/**
 * Seed alerts for the Alert center (Design reference PulseAlerts). Names and
 * locations are bilingual; values and units are not.
 */
export const ALERTS_SEED: Alert[] = [
  { sensorName: L("Four de recuit #3", "Annealing furnace #3"), loc: L("Atelier A · Zone 2", "Workshop A · Zone 2"), severity: "critical", value: 847, threshold: 830, unit: "°C", triggeredAt: NOW - 4 * MIN, active: true },
  { sensorName: L("Turbine vapeur", "Steam turbine"), loc: L("Salle machines", "Machine room"), severity: "critical", value: 5.4, threshold: 5.0, unit: "mm/s", triggeredAt: NOW - 11 * MIN, active: true },
  { sensorName: L("Armoire élec. Q7", "Electrical cabinet Q7"), loc: L("TGBT Nord", "North switchboard"), severity: "warning", value: 66, threshold: 64, unit: "A", triggeredAt: NOW - 12 * MIN, active: true },
  { sensorName: L("Convoyeur L2", "Conveyor L2"), loc: L("Ligne 2", "Line 2"), severity: "warning", value: 3.2, threshold: 3.0, unit: "mm/s", triggeredAt: NOW - 26 * MIN, active: true },
  { sensorName: L("Four de recuit #3", "Annealing furnace #3"), loc: L("Atelier A · Zone 2", "Workshop A · Zone 2"), severity: "critical", value: 851, threshold: 830, unit: "°C", triggeredAt: NOW - 3 * HOUR, active: false, durationMin: 22 },
  { sensorName: L("Séchoir 1", "Dryer 1"), loc: L("Zone séchage", "Drying zone"), severity: "warning", value: 74, threshold: 70, unit: "%HR", triggeredAt: NOW - 5 * HOUR, active: false, durationMin: 9 },
  { sensorName: L("Ligne hydraulique", "Hydraulic line"), loc: L("Presse 4", "Press 4"), severity: "warning", value: 251, threshold: 245, unit: "bar", triggeredAt: NOW - 8 * HOUR, active: false, durationMin: 14 },
  { sensorName: L("Compresseur A", "Compressor A"), loc: L("Hall compresseurs", "Compressor hall"), severity: "critical", value: 9.4, threshold: 9.0, unit: "bar", triggeredAt: NOW - 26 * HOUR, active: false, durationMin: 6 },
];

/**
 * Seed inventory rows (Design reference PulseInventory). `last` is a bilingual
 * relative label; `added` is a locale-neutral date.
 */
export const INVENTORY_SEED: InventoryRow[] = [
  { name: L("Four de recuit #3", "Annealing furnace #3"), type: "temperature", loc: L("Atelier A · Zone 2", "Workshop A · Zone 2"), online: true, last: L("à l'instant", "just now"), added: "12/03/2026" },
  { name: L("Compresseur A", "Compressor A"), type: "pressure", loc: L("Hall compresseurs", "Compressor hall"), online: true, last: L("il y a 2 s", "2 s ago"), added: "12/03/2026" },
  { name: L("Convoyeur L2", "Conveyor L2"), type: "vibration", loc: L("Ligne 2", "Line 2"), online: true, last: L("à l'instant", "just now"), added: "28/03/2026" },
  { name: L("Chaudière Est", "East boiler"), type: "temperature", loc: L("Chaufferie", "Boiler room"), online: true, last: L("il y a 1 s", "1 s ago"), added: "02/04/2026" },
  { name: L("Ligne hydraulique", "Hydraulic line"), type: "pressure", loc: L("Presse 4", "Press 4"), online: true, last: L("à l'instant", "just now"), added: "02/04/2026" },
  { name: L("Turbine vapeur", "Steam turbine"), type: "vibration", loc: L("Salle machines", "Machine room"), online: true, last: L("à l'instant", "just now"), added: "19/05/2026" },
  { name: L("Armoire élec. Q7", "Electrical cabinet Q7"), type: "current", loc: L("TGBT Nord", "North switchboard"), online: true, last: L("il y a 3 s", "3 s ago"), added: "19/05/2026" },
  { name: L("Vanne pression 4", "Pressure valve 4"), type: "pressure", loc: L("Collecteur Sud", "South manifold"), online: false, last: L("il y a 4 min", "4 min ago"), added: "01/06/2026" },
  { name: L("Extracteur toit", "Roof extractor"), type: "flow", loc: L("Toiture", "Roof"), online: false, last: L("il y a 6 min", "6 min ago"), added: "01/06/2026" },
];

/** Seed threshold configs (Design reference PulseThresholds). */
export const THRESHOLD_CONFIGS: ThresholdConfig[] = [
  { id: "s1", name: L("Four de recuit #3", "Annealing furnace #3"), unit: "°C", dmin: 700, dmax: 900, tmin: 762, tmax: 802, cur: 812, warn: 800, crit: 830 },
  { id: "s2", name: L("Compresseur A", "Compressor A"), unit: "bar", dmin: 0, dmax: 12, tmin: 4.2, tmax: 7, cur: 6.2, warn: 8, crit: 9 },
  { id: "s9", name: L("Turbine vapeur", "Steam turbine"), unit: "mm/s", dmin: 0, dmax: 8, tmin: 1.8, tmax: 3.6, cur: 5.4, warn: 3, crit: 5 },
  { id: "s5", name: L("Ligne hydraulique", "Hydraulic line"), unit: "bar", dmin: 0, dmax: 300, tmin: 180, tmax: 225, cur: 212, warn: 245, crit: 265 },
  { id: "s6", name: L("Séchoir 1", "Dryer 1"), unit: "%HR", dmin: 0, dmax: 100, tmin: 28, tmax: 45, cur: 34, warn: 70, crit: 85 },
];

/**
 * Persists edited warning/critical thresholds back onto the shared seed config.
 * Demo-only: there is no backend, so mutating the module data lets a later
 * re-selection re-read the saved values.
 * @param index Index into {@link THRESHOLD_CONFIGS}.
 * @param warn New warning threshold.
 * @param crit New critical threshold.
 */
export function saveThresholdConfig(index: number, warn: number, crit: number): void {
  const c = THRESHOLD_CONFIGS[index];
  if (!c) return;
  c.warn = warn;
  c.crit = crit;
}

/** Types available in the "add sensor" dialog, in display order. */
export const SENSOR_TYPE_ORDER = [
  "temperature",
  "pressure",
  "vibration",
  "humidity",
  "flow",
  "current",
] as const;
