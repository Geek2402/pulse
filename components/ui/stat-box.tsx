import { cn } from "@/lib/utils";

/**
 * Stat box (Sensor Detail) — a small surface card with an uppercase label and
 * a large mono value, optionally with a muted unit suffix.
 */
export function StatBox({
  label,
  value,
  unit,
  className,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex-1 rounded-md bg-surface px-[14px] py-3 shadow-sm",
        className,
      )}
    >
      <div className="mb-[5px] text-[10px] uppercase tracking-[0.1em] text-[color-mix(in_srgb,var(--color-text)_50%,transparent)]">
        {label}
      </div>
      <div className="font-mono text-2xl leading-none font-semibold">
        {value}
        {unit ? (
          <span className="ml-1 text-[13px] text-[color-mix(in_srgb,var(--color-text)_50%,transparent)]">
            {unit}
          </span>
        ) : null}
      </div>
    </div>
  );
}
