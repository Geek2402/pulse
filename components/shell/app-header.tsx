import { Kicker } from "@/components/ui/kicker";
import { cn } from "@/lib/utils";
import { HeaderActionsMenu } from "./header-actions-menu";

/**
 * Sticky screen header: a kicker + title on the left, optional inline meta
 * (separated by a hairline divider) and right-aligned controls, closed by the
 * Nocturne fade-ended bottom rule (Design/DESIGN_SYSTEM.md §4).
 *
 * Responsive: the meta hides below `md` and the actions collapse into a "donut"
 * overflow menu below `lg` (tablet/mobile), rendering inline only on `lg`+.
 */
export function AppHeader({
  kicker,
  title,
  meta,
  actions,
  className,
}: {
  kicker: string;
  title: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "rule-fade-full flex items-center gap-[var(--space-4)] px-[var(--space-6)] py-4",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <Kicker>{kicker}</Kicker>
        <div className="truncate font-heading text-xl leading-none font-medium">
          {title}
        </div>
      </div>

      {meta ? (
        <>
          <div className="mx-1.5 hidden h-[34px] w-px bg-divider md:block" />
          <div className="hidden items-center gap-4 text-[13px] md:flex">{meta}</div>
        </>
      ) : null}

      {actions ? (
        <div className="ml-auto flex items-center">
          <div className="hidden items-center gap-3.5 lg:flex">{actions}</div>
          <HeaderActionsMenu>{actions}</HeaderActionsMenu>
        </div>
      ) : null}
    </header>
  );
}
