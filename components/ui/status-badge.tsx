import { cn } from "@/lib/utils";

/** Statuses a badge can display (the semantic states plus replay). */
export type BadgeStatus = "nominal" | "warning" | "critical" | "offline" | "replay";

/**
 * Pill status badge — tinted from the current status color (`--sc`) with a
 * leading 6px dot (Design/DESIGN_SYSTEM.md §1.2). Setting `data-status` drives
 * `--sc` for both the tint and the dot.
 */
export function StatusBadge({
  status,
  children,
  className,
}: {
  status: BadgeStatus;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      data-status={status}
      className={cn(
        "inline-flex flex-none items-center gap-1.5 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--sc)_18%,transparent)] px-2 py-[3px] text-[10px] uppercase tracking-[0.06em] text-[var(--sc)]",
        className,
      )}
    >
      <span className="size-1.5 flex-none rounded-full bg-[var(--sc)]" />
      {children}
    </span>
  );
}
