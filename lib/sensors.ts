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
  { id: "s8", name: { fr: "Armoire élec. Q7", en: "Electrical cabinet Q7" }, loc: { fr: "TGBT Nord", en: "North switchboard" }, type: "current", unit: "A", value: 66, base: 65, warn: 64, crit: 80, step: 1.4, decimals: 0 },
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
