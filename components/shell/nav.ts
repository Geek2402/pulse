import type { ComponentType } from "react";
import {
  AlertsIcon,
  OverviewIcon,
  SensorsIcon,
  SettingsIcon,
  ThresholdsIcon,
} from "@/components/ui/icons";
import type { getDict } from "@/lib/dictionaries/dictionary";
import { paths } from "@/paths";

/** A single sidebar navigation entry. */
export interface NavItem {
  /** Route target (from the `paths` registry). */
  href: string;
  /** Icon component for the item. */
  icon: ComponentType<{ size?: number }>;
  /** Resolves the item's label from the active dictionary. */
  label: (t: ReturnType<typeof getDict>) => string;
  /** Route prefix used to mark the item active (defaults to `href`). */
  match?: string;
  /** Whether the item shows the active-alert count badge. */
  showAlertBadge?: boolean;
}

/** The sidebar navigation, in display order (Design/DESIGN_SYSTEM.md §4). */
export const NAV_ITEMS: NavItem[] = [
  { href: paths.overview, icon: OverviewIcon, label: (t) => t.shell.navOverview, match: "/" },
  { href: paths.sensors, icon: SensorsIcon, label: (t) => t.shell.navSensors, match: "/sensors" },
  { href: paths.alerts, icon: AlertsIcon, label: (t) => t.shell.navAlerts, showAlertBadge: true },
  { href: paths.thresholds, icon: ThresholdsIcon, label: (t) => t.shell.navThresholds },
  { href: paths.settings, icon: SettingsIcon, label: (t) => t.shell.navSettings },
];
