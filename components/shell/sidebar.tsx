"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { activeAlertCount } from "@/lib/status";
import { SEED_SENSORS } from "@/lib/sensors";
import { cn } from "@/lib/utils";
import { paths } from "@/paths";
import { CloseIcon, LogoMark } from "@/components/ui/icons";
import LangToggle from "@/components/ui/lang-toggle";
import { NAV_ITEMS } from "./nav";

/** Active-alert count shown on the Alerts nav badge (static, from the seed). */
const ALERT_COUNT = activeAlertCount(SEED_SENSORS);

/**
 * App sidebar (216px): brand → nav items (active item accent-tinted, Alerts
 * carries the critical-count badge) → footer (language toggle + version
 * string). Design/DESIGN_SYSTEM.md §4.
 *
 * Responsive: a static column at `lg`+, and an off-canvas drawer below `lg`
 * (tablet/mobile) — slid in over a dimmed backdrop, controlled by `open` and
 * dismissed via `onClose` (backdrop click, close button, or nav selection).
 */
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const t = getDict(lang);

  /** True when the given nav item matches the current route. */
  const isActive = (match: string) =>
    match === "/" ? pathname === "/" : pathname.startsWith(match);

  return (
    <>
      {/* Backdrop — drawer mode only (below lg). */}
      <div
        aria-hidden
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-[color-mix(in_srgb,var(--color-bg)_70%,transparent)] backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[216px] flex-none flex-col gap-[3px] bg-surface px-3 py-[var(--space-4)] shadow-xl transition-transform duration-300",
          "lg:static lg:z-auto lg:shadow-none lg:transition-none",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="mb-[var(--space-4)] flex items-center justify-between">
          <Link
            href={paths.overview}
            onClick={onClose}
            className="flex items-center gap-[9px] px-2 py-1.5 text-inherit no-underline"
          >
            <LogoMark size={20} />
            <span className="font-heading text-[19px] font-medium tracking-[-0.01em]">
              {t.shell.brand}
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.shell.closeMenu}
            className="iconbtn lg:hidden"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        {NAV_ITEMS.map((item) => {
          const active = isActive(item.match ?? item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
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
    </>
  );
}