"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { activeAlertCount } from "@/lib/status";
import { SEED_SENSORS } from "@/lib/sensors";
import { cn } from "@/lib/utils";
import { paths } from "@/paths";
import { LogoMark } from "@/components/ui/icons";
import LangToggle from "@/components/ui/lang-toggle";
import { NAV_ITEMS } from "./nav";

/** Active-alert count shown on the Alerts nav badge (static, from the seed). */
const ALERT_COUNT = activeAlertCount(SEED_SENSORS);

/**
 * App sidebar (216px, fixed): brand → nav items (active item accent-tinted,
 * Alerts carries the critical-count badge) → footer (language toggle + version
 * string). Design/DESIGN_SYSTEM.md §4.
 */
export function Sidebar() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const t = getDict(lang);

  /** True when the given nav item matches the current route. */
  const isActive = (match: string) =>
    match === "/" ? pathname === "/" : pathname.startsWith(match);

  return (
    <aside className="flex w-[216px] flex-none flex-col gap-[3px] bg-surface px-3 py-[var(--space-4)]">
      <Link
        href={paths.overview}
        className="mb-[var(--space-4)] flex items-center gap-[9px] px-2 py-1.5 text-inherit no-underline"
      >
        <LogoMark size={20} />
        <span className="font-heading text-[19px] font-medium tracking-[-0.01em]">
          {t.shell.brand}
        </span>
      </Link>

      {NAV_ITEMS.map((item) => {
        const active = isActive(item.match ?? item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] no-underline transition-colors",
              active
                ? "bg-accent/15 text-accent"
                : "text-[color-mix(in_srgb,var(--color-text)_76%,transparent)] hover:bg-[color-mix(in_srgb,var(--color-text)_6%,transparent)] hover:text-text",
            )}
          >
            <Icon size={18} />
            <span>{item.label(t)}</span>
            {item.showAlertBadge && ALERT_COUNT > 0 ? (
              <span className="ml-auto rounded-full bg-critical/22 px-1.5 py-px font-mono text-[11px] font-semibold text-critical">
                {ALERT_COUNT}
              </span>
            ) : null}
          </Link>
        );
      })}

      <div className="mt-auto flex flex-col gap-[9px] p-2">
        <LangToggle />
        <div className="text-[10.5px] tracking-[0.04em] text-[color-mix(in_srgb,var(--color-text)_38%,transparent)]">
          {t.shell.version}
        </div>
      </div>
    </aside>
  );
}
