/**
 * Typed registry of every route in the app. Always reference `paths` in a
 * `<Link href>`, `router.push`, or redirect — never a hardcoded route string.
 */
export const paths = {
  /** Overview / Dashboard — the fleet at a glance. */
  overview: "/",
  /** Sensor inventory (management view). */
  sensors: "/sensors",
  /** Sensor detail — real-time + replay chart. */
  sensorDetail: (id: string) => `/sensors/${id}`,
  /** Alert center. */
  alerts: "/alerts",
  /** Threshold configuration. */
  thresholds: "/thresholds",
  /** General settings. */
  settings: "/settings",
  /** Empty / first-run onboarding. */
  onboarding: "/onboarding",
  /** Component gallery reference. */
  components: "/components",
} as const;
