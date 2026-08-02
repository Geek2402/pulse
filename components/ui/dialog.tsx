"use client";

import { useEffect } from "react";

/**
 * Lightweight modal dialog at the top elevation (Design §2). Closes on
 * backdrop click or Escape. Reserved for destructive decisions and short
 * forms; saves use a discreet confirmation instead of a modal.
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 grid place-items-center bg-[color-mix(in_srgb,var(--color-neutral-900)_50%,transparent)] p-[var(--space-4)]"
    >
      <div className="flex w-[min(440px,100%)] flex-col gap-[var(--space-3)] rounded-lg bg-surface p-[var(--space-4)] shadow-lg">
        <div className="font-heading text-xl font-medium">{title}</div>
        <div className="text-sm opacity-85">{children}</div>
        {footer ? (
          <div className="mt-[var(--space-2)] flex justify-end gap-[var(--space-2)]">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
