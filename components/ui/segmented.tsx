"use client";

import { cn } from "@/lib/utils";

/** A single option in a segmented control. */
export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Generic segmented control (the Nocturne `.seg` pattern): a bordered row of
 * options where the active one gets an inset accent ring and accent text.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex overflow-hidden rounded-md border border-divider",
        className,
      )}
    >
      {options.map((opt, i) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "cursor-pointer border-0 bg-transparent px-3 py-[7px] text-[13px] transition-colors",
              i > 0 && "border-l border-divider",
              active
                ? "text-accent [box-shadow:inset_0_0_0_1px_var(--color-accent)]"
                : "text-text hover:bg-[color-mix(in_srgb,var(--color-text)_7%,transparent)]",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
