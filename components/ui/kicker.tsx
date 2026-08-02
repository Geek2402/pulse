import { cn } from "@/lib/utils";

/**
 * Screen/section kicker — a 10px uppercase accent label
 * (letter-spacing .14em) sitting above a heading (Design §1.3).
 */
export function Kicker({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "text-[10px] uppercase tracking-[0.14em] text-accent",
        className,
      )}
    >
      {children}
    </div>
  );
}
