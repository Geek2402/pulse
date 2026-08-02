"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { paths } from "@/paths";
import { LogoMark, MenuIcon } from "@/components/ui/icons";
import { Sidebar } from "./sidebar";

/**
 * App shell — the 216px sidebar beside a fluid main column. At `lg`+ the
 * sidebar is a static column; below `lg` (tablet/mobile) it collapses into an
 * off-canvas drawer opened from the `MobileBar` hamburger. Screens render their
 * own `AppHeader` and scrolling content inside `children`
 * (Design/DESIGN_SYSTEM.md §4).
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  /** Close the drawer whenever the route changes. */
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  /** Close the drawer on Escape while it is open. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex h-screen overflow-hidden bg-bg text-text">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <MobileBar onOpen={() => setOpen(true)} />
        {children}
      </main>
    </div>
  );
}

/**
 * Compact top bar shown only below `lg` (tablet/mobile): a hamburger that opens
 * the sidebar drawer, next to the brand mark. Hidden once the static sidebar
 * takes over at `lg`+.
 */
function MobileBar({ onOpen }: { onOpen: () => void }) {
  const { lang } = useLanguage();
  const t = getDict(lang);

  return (
    <div className="rule-fade-full flex items-center gap-2.5 px-[var(--space-5)] py-2.5 lg:hidden">
      <button type="button" onClick={onOpen} aria-label={t.shell.openMenu} className="iconbtn">
        <MenuIcon size={22} />
      </button>
      <Link
        href={paths.overview}
        className="flex items-center gap-2 text-inherit no-underline"
      >
        <LogoMark size={18} />
        <span className="font-heading text-[17px] font-medium tracking-[-0.01em]">
          {t.shell.brand}
        </span>
      </Link>
    </div>
  );
}

/**
 * Standard scrolling content region under an `AppHeader`, padded per the
 * Nocturne content spacing (`--space-6`).
 */
export function AppContent({ children }: { children: React.ReactNode }) {
  return <div className="flex-1 overflow-auto p-[var(--space-6)]">{children}</div>;
}