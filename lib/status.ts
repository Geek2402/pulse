import type { Lang, Sensor, SensorStatus } from "./types";
import { getDict } from "./dictionaries/dictionary";

/**
 * Derives a sensor's semantic status from its value and thresholds
 * (Design/DESIGN_SYSTEM.md §5): offline → critical → warning → nominal.
 * @param sensor - The sensor to evaluate.
 * @returns The derived status.
 */
export function statusOf(sensor: Sensor): SensorStatus {
  if (sensor.offline) return "offline";
  if (sensor.value >= sensor.crit) return "critical";
  if (sensor.value >= sensor.warn) return "warning";
  return "nominal";
}

/** Maps a sensor status to its Nocturne status CSS variable (for canvas/inline use). */
export const STATUS_VAR: Record<SensorStatus, string> = {
  nominal: "var(--st-nominal)",
  warning: "var(--st-warning)",
  critical: "var(--st-critical)",
  offline: "var(--st-offline)",
};

/**
 * Returns the localized label for a sensor status.
 * @param status - The status to label.
 * @param lang - The active UI language.
 * @returns The translated status label.
 */
export function statusLabel(status: SensorStatus, lang: Lang): string {
  const t = getDict(lang);
  const map: Record<SensorStatus, string> = {
    nominal: t.common.nominal,
    warning: t.common.warning,
    critical: t.common.critical,
    offline: t.common.offline,
  };
  return map[status];
}

/** Count of sensors currently in a warning or critical (non-offline) state. */
export function activeAlertCount(sensors: Sensor[]): number {
  return sensors.filter((s) => !s.offline && s.value >= s.warn).length;
}
