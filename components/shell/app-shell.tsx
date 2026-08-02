import { Sidebar } from "./sidebar";

/**
 * App shell — the fixed 216px sidebar beside a fluid main column. Screens
 * render their own `AppHeader` and scrolling content inside `children`
 * (Design/DESIGN_SYSTEM.md §4).
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-bg text-text">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {children}
      </main>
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
