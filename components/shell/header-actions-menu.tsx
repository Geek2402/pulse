"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { MoreIcon } from "@/components/ui/icons";

/**
 * Overflow "donut" menu for the {@link AppHeader} actions on narrow viewports.
 * Shown only below `lg`: a kebab button that opens a popover stacking the same
 * header actions vertically. Closes on outside click, Escape or route-driven
 * unmount. On `lg`+ it is hidden and the actions render inline instead.
 */
export function HeaderActionsMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { lang } = useLanguage();
  const t = getDict(lang);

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

  return (
    <div ref={ref} className="relative lg:hidden">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.shell.moreActions}
        onClick={() => setOpen((o) => !o)}
        className="iconbtn"
      >
        <MoreIcon size={20} />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 flex min-w-[220px] flex-col items-stretch gap-3 rounded-md border border-divider bg-surface p-3 shadow-[var(--shadow-md)]"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
