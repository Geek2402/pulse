import { Kicker } from "@/components/ui/kicker";
import { cn } from "@/lib/utils";

/**
 * Sticky screen header: a kicker + title on the left, optional inline meta
 * (separated by a hairline divider) and right-aligned controls, closed by the
 * Nocturne fade-ended bottom rule (Design/DESIGN_SYSTEM.md §4).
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
      <div className="flex flex-col gap-0.5">
        <Kicker>{kicker}</Kicker>
        <div className="font-heading text-xl leading-none font-medium">{title}</div>
      </div>

      {meta ? (
        <>
          <div className="mx-1.5 h-[34px] w-px bg-divider" />
          <div className="flex items-center gap-4 text-[13px]">{meta}</div>
        </>
      ) : null}

      {actions ? (
        <div className="ml-auto flex items-center gap-3.5">{actions}</div>
      ) : null}
    </header>
  );
}
