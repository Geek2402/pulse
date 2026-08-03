import type { Sensor } from "./types";

/**
 * Seed fleet for the prototype (Design/DESIGN_SYSTEM.md §5 + dashboard
 * reference). Two sensors are offline. Values are simulated client-side;
 * swap this module for a real socket feed in production.
 */
export const SEED_SENSORS: Sensor[] = [
  { id: "s1", name: { fr: "Four de recuit #3", en: "Annealing furnace #3" }, loc: { fr: "Atelier A · Zone 2", en: "Workshop A · Zone 2" }, type: "temperature", unit: "°C", value: 847, base: 840, warn: 760, crit: 830, step: 7, decimals: 0 },
  { id: "s2", name: { fr: "Compresseur A", en: "Compressor A" }, loc: { fr: "Hall compresseurs", en: "Compressor hall" }, type: "pressure", unit: "bar", value: 6.2, base: 6.2, warn: 8, crit: 9, step: 0.18, decimals: 1 },
  { id: "s3", name: { fr: "Convoyeur L2", en: "Conveyor L2" }, loc: { fr: "Ligne 2", en: "Line 2" }, type: "vibration", unit: "mm/s", value: 3.2, base: 3.1, warn: 3.0, crit: 5, step: 0.26, decimals: 1 },
  { id: "s4", name: { fr: "Chaudière Est", en: "East boiler" }, loc: { fr: "Chaufferie", en: "Boiler room" }, type: "temperature", unit: "°C", value: 134, base: 132, warn: 165, crit: 185, step: 3, decimals: 0 },
  { id: "s5", name: { fr: "Ligne hydraulique", en: "Hydraulic line" }, loc: { fr: "Presse 4", en: "Press 4" }, type: "pressure", unit: "bar", value: 212, base: 210, warn: 245, crit: 265, step: 3, decimals: 0 },
  { id: "s6", name: { fr: "Séchoir 1", en: "Dryer 1" }, loc: { fr: "Zone séchage", en: "Drying zone" }, type: "humidity", unit: "%HR", value: 34, base: 35, warn: 70, crit: 85, step: 1.5, decimals: 0 },
  { id: "s7", name: { fr: "Pompe process B", en: "Process pump B" }, loc: { fr: "Station pompage", en: "Pumping station" }, type: "flow", unit: "m³/h", value: 48, base: 49, warn: 80, crit: 95, step: 2, decimals: 0 },
  { id: "s8", name: { fr: "Armoire élec. Q7", en: "Electrical cabinet Q7" }, loc: { fr: "TGBT Nord", en: "North switchboard" }, type: "current", unit: "A", value: 70, base: 70, warn: 64, crit: 80, step: 1.6, decimals: 0 },
  { id: "s9", name: { fr: "Turbine vapeur", en: "Steam turbine" }, loc: { fr: "Salle machines", en: "Machine room" }, type: "vibration", unit: "mm/s", value: 5.4, base: 5.2, warn: 3, crit: 5, step: 0.22, decimals: 1 },
  { id: "s10", name: { fr: "Cuve mélange", en: "Mixing tank" }, loc: { fr: "Atelier B", en: "Workshop B" }, type: "temperature", unit: "°C", value: 61, base: 60, warn: 90, crit: 110, step: 2, decimals: 0 },
  { id: "s11", name: { fr: "Vanne pression 4", en: "Pressure valve 4" }, loc: { fr: "Collecteur Sud", en: "South manifold" }, type: "pressure", unit: "bar", value: 0, base: 0, warn: 8, crit: 9, step: 0, decimals: 1, offline: true },
  { id: "s12", name: { fr: "Extracteur toit", en: "Roof extractor" }, loc: { fr: "Toiture", en: "Roof" }, type: "flow", unit: "m³/h", value: 0, base: 0, warn: 80, crit: 95, step: 0, decimals: 0, offline: true },
];

/** Number of points kept in a sparkline / short history buffer. */
export const HISTORY_LENGTH = 48;

/**
 * Returns a fresh deep copy of the seed fleet so mutations during simulation
 * never touch the shared constant.
 */
export function cloneSeed(): Sensor[] {
  return SEED_SENSORS.map((s) => ({ ...s }));
}

/**
 * Advances a value one simulation tick: mean-reverts toward `base` with a
 * bounded random walk (Design/DESIGN_SYSTEM.md §5), clamped at 0.
 * @param sensor - The sensor to step (read-only).
 * @returns The next value.
 */
export function nextValue(sensor: Sensor): number {
  if (sensor.offline) return 0;
  const drift = (sensor.base - sensor.value) * 0.05;
  const noise = (Math.random() - 0.5) * sensor.step;
  return Math.max(0, sensor.value + drift + noise);
}

/**
 * The one active sensor scripted to sweep through all three states
 * (nominal → warning → critical) so the dashboard always shows a live
 * status transition. The rest of the fleet keeps its seeded status.
 */
export const CYCLE_SENSOR_ID = "s3";

/**
 * Sensors pinned to a fixed alert state so the dashboard always displays two
 * criticals and one warning that never resolve — their values still fluctuate,
 * but are clamped so they never leave their band.
 */
const PINNED_STATUS: Record<string, "warning" | "critical"> = {
  s1: "critical",
  s9: "critical",
  s8: "warning",
};

/**
 * Deterministic value for the cycling sensor: a slow sine that dips safely into
 * the nominal band and rises above the critical threshold, crossing both the
 * warning and critical lines each period (~70s at the 1s tick).
 * @param sensor - The cycling sensor (read for its thresholds).
 * @param frame - The monotonic tick counter driving the phase.
 * @returns The next value.
 */
export function cycleValue(sensor: Sensor, frame: number): number {
  const low = sensor.warn * 0.55;
  const high = sensor.crit * 1.22;
  const center = (low + high) / 2;
  const amp = (high - low) / 2;
  return Math.max(0, center + amp * Math.sin(frame / 11));
}

/**
 * Advances the whole fleet one simulation tick, returning a **new** array of
 * **new** sensor objects (offline sensors are returned unchanged). Immutability
 * is required so memoized cards re-render on every value change. Pinned sensors
 * are clamped inside their band; the {@link CYCLE_SENSOR_ID} sensor follows
 * {@link cycleValue}; all others mean-revert via {@link nextValue}.
 * @param sensors - The current fleet.
 * @param frame - The monotonic tick counter.
 * @returns The advanced fleet.
 */
export function stepFleet(sensors: Sensor[], frame: number): Sensor[] {
  return sensors.map((s) => {
    if (s.offline) return s;
    let value = s.id === CYCLE_SENSOR_ID ? cycleValue(s, frame) : nextValue(s);
    const pin = PINNED_STATUS[s.id];
    if (pin === "critical") {
      value = Math.max(value, s.crit + (s.crit - s.warn) * 0.12);
    } else if (pin === "warning") {
      const margin = (s.crit - s.warn) * 0.1;
      value = Math.min(Math.max(value, s.warn + margin), s.crit - margin);
    }
    return { ...s, value };
  });
}

/**
 * Builds a seeded history buffer of length `HISTORY_LENGTH` ending near the
 * sensor's current value (used for sparklines on first paint).
 * @param sensor - The sensor to seed history for.
 * @returns An array of historical values (dashed-flat zeros when offline).
 */
export function seedHistory(sensor: Sensor): number[] {
  const arr: number[] = [];
  let v = sensor.offline ? 0 : sensor.value;
  for (let i = 0; i < HISTORY_LENGTH - 1; i++) {
    v += (sensor.base - v) * 0.05 + (Math.random() - 0.5) * (sensor.step || 0.4);
    arr.push(v);
  }
  arr.push(sensor.offline ? 0 : sensor.value);
  return arr;
}
