"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronDownIcon } from "./icons";

/** A single option in a {@link Select}. */
export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Nocturne-styled select (a custom listbox, not a native `<select>`, so the
 * dropdown can be themed). A trigger button carries the current label + chevron;
 * the popover lists the options with the active one accent-tinted. Closes on
 * outside click, Escape or selection.
 */
export function Select<T extends string>({
  options,
  value,
  onChange,
  className,
  ariaLabel,
  disabled,
}: {
  options: SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  ariaLabel?: string;
  /** When true, the trigger is dimmed and cannot be opened. */
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  /** Close the popover on outside click or Escape while it is open. */
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = options.find((o) => o.value === value);

  return (
    <div ref={ref} className={cn("relative w-auto min-w-[150px]", className)}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
        className="input flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="truncate">{current?.label ?? ""}</span>
        <ChevronDownIcon
          size={16}
          className={cn(
            "flex-none text-[color-mix(in_srgb,var(--color-text)_55%,transparent)] transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          className="absolute right-0 z-40 mt-1.5 flex min-w-full flex-col gap-px rounded-md border border-divider bg-surface p-1 shadow-[var(--shadow-md)]"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center rounded-sm px-2.5 py-1.5 text-left text-[13px] whitespace-nowrap transition-colors",
                  active
                    ? "bg-accent/15 text-accent"
                    : "text-text hover:bg-[color-mix(in_srgb,var(--color-text)_7%,transparent)]",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
