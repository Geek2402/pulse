/** Supported UI language codes. */
export type Lang = "fr" | "en";

/** A string available in both UI languages. Numbers and units are never localized. */
export interface Localized {
  fr: string;
  en: string;
}

/** The five unambiguous sensor states plus the historical replay mode. */
export type SensorStatus = "nominal" | "warning" | "critical" | "offline";

/** Measurement families a sensor can belong to. */
export type SensorType =
  | "temperature"
  | "pressure"
  | "vibration"
  | "humidity"
  | "flow"
  | "current";

/** Alert severity — a threshold breach is either a warning or a critical. */
export type AlertSeverity = "warning" | "critical";

/**
 * A sensor in the fleet, matching the prototype seed shape
 * (Design/DESIGN_SYSTEM.md §5). Values are simulated client-side.
 */
export interface Sensor {
  id: string;
  name: Localized;
  loc: Localized;
  type: SensorType;
  unit: string;
  /** Current live value. */
  value: number;
  /** Baseline the live simulation mean-reverts toward. */
  base: number;
  /** Warning threshold. */
  warn: number;
  /** Critical threshold. */
  crit: number;
  /** Per-tick random walk amplitude. */
  step: number;
  /** Decimal places used when formatting the value. */
  decimals: number;
  /** Whether the sensor is disconnected (no signal). */
  offline?: boolean;
}

/** A triggered threshold breach shown in the Alert center. */
export interface Alert {
  sensorName: Localized;
  loc: Localized;
  severity: AlertSeverity;
  /** Measured value at the breach. */
  value: number;
  /** Threshold that was crossed. */
  threshold: number;
  unit: string;
  /** Epoch ms the alert was triggered. */
  triggeredAt: number;
  /** Whether the breach is still ongoing. */
  active: boolean;
  /** Duration in minutes once resolved. */
  durationMin?: number;
}

/** A row in the sensor inventory (management view). */
export interface InventoryRow {
  name: Localized;
  type: SensorType;
  loc: Localized;
  online: boolean;
  /** Bilingual relative last-reading label, e.g. "à l'instant" / "just now". */
  last: Localized;
  /** Added date, dd/mm/yyyy (locale-neutral). */
  added: string;
}

/** A sensor's threshold-configuration record for the Thresholds screen. */
export interface ThresholdConfig {
  /** Id of the matching seeded sensor (links to its detail page). */
  id: string;
  name: Localized;
  unit: string;
  /** Display range minimum (sensor's scale). */
  dmin: number;
  /** Display range maximum. */
  dmax: number;
  /** Usual-range band minimum. */
  tmin: number;
  /** Usual-range band maximum. */
  tmax: number;
  /** Current value marker. */
  cur: number;
  warn: number;
  crit: number;
}
