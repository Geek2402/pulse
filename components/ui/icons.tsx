import type { SVGProps } from "react";
import type { SensorType } from "@/lib/types";

/** Shared props for the line icons. */
type IconProps = SVGProps<SVGSVGElement> & {
  /** Square size in px (default 18). */
  size?: number;
};

/**
 * Base wrapper for Nocturne line icons: `currentColor` stroke at width 1.6,
 * round caps/joins, no fill (Design/DESIGN_SYSTEM.md §1.8).
 */
function Line({ size = 18, children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

/* ── Sensor-type icons ──────────────────────────────────────────────────── */

export const ThermometerIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />
  </Line>
);

export const GaugeIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M12 15l3.5-3.5" />
    <path d="M3.3 19a10 10 0 1 1 17.4 0" />
  </Line>
);

export const VibrationIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </Line>
);

export const DropletIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5S12.5 4 12 2C11.5 4 10 6.5 8 8.5S5 13 5 15a7 7 0 0 0 7 7Z" />
  </Line>
);

export const FlowIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M12.8 19.6A2 2 0 1 0 14 16H2" />
    <path d="M17.5 8a2.5 2.5 0 1 1 2 4H2" />
    <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
  </Line>
);

export const CurrentIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M13 2 4.1 12.9a1 1 0 0 0 .8 1.6h6.1l-1 7.5 8.9-10.9a1 1 0 0 0-.8-1.6h-6.1z" />
  </Line>
);

/** Maps a sensor type to its icon component. */
const SENSOR_TYPE_ICONS: Record<SensorType, (p: IconProps) => React.ReactElement> = {
  temperature: ThermometerIcon,
  pressure: GaugeIcon,
  vibration: VibrationIcon,
  humidity: DropletIcon,
  flow: FlowIcon,
  current: CurrentIcon,
};

/** Renders the icon for a given sensor type. */
export function SensorTypeIcon({ type, ...props }: IconProps & { type: SensorType }) {
  const Icon = SENSOR_TYPE_ICONS[type];
  return <Icon {...props} />;
}

/* ── Navigation icons ───────────────────────────────────────────────────── */

export const OverviewIcon = (p: IconProps) => (
  <Line {...p}>
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
  </Line>
);

export const SensorsIcon = (p: IconProps) => (
  <Line {...p}>
    <rect x="5" y="5" width="14" height="14" rx="1" />
    <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
  </Line>
);

export const AlertsIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </Line>
);

export const ThresholdsIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
  </Line>
);

export const SettingsIcon = (p: IconProps) => (
  <Line {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1l2.1-2.1M17 7l2.1-2.1" />
  </Line>
);

/* ── Action icons ───────────────────────────────────────────────────────── */

export const PlusIcon = (p: IconProps) => (
  <Line strokeWidth={1.8} {...p}>
    <path d="M12 5v14M5 12h14" />
  </Line>
);

export const EyeIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7z" />
    <circle cx="12" cy="12" r="2.5" />
  </Line>
);

export const TrashIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
  </Line>
);

export const ReplayIcon = (p: IconProps) => (
  <Line strokeWidth={1.7} {...p}>
    <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
    <path d="M3 21v-5h5" />
  </Line>
);

export const CheckIcon = (p: IconProps) => (
  <Line strokeWidth={2} {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Line>
);

export const AlertCircleIcon = (p: IconProps) => (
  <Line strokeWidth={1.8} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v4M12 16h.01" />
  </Line>
);

export const ChevronRightIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M9 18l6-6-6-6" />
  </Line>
);

export const ChevronDownIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M6 9l6 6 6-6" />
  </Line>
);

/**
 * Vertical "kebab" more-menu icon (three filled dots) — used to collapse header
 * actions into an overflow menu on narrow viewports.
 */
export const MoreIcon = ({ size = 18, ...props }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <circle cx="12" cy="5" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="12" cy="19" r="1.7" />
  </svg>
);

export const MenuIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </Line>
);

export const CloseIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Line>
);

/**
 * The Pulse brand mark — accent ring with a filled inner dot. Uses its own
 * 18×18 viewBox and fixed accent colors (Design/DESIGN_SYSTEM.md §7).
 */
export function LogoMark({ size = 20, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" {...props}>
      <circle cx="9" cy="9" r="7" stroke="var(--color-accent)" strokeWidth="1.5" />
      <circle cx="9" cy="9" r="2.6" fill="var(--color-accent)" />
    </svg>
  );
}
