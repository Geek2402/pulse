import { cn } from "@/lib/utils";

/** Tag visual variants (Nocturne mono palette: accent-2 reads like accent). */
type TagVariant = "accent" | "neutral" | "outline";

/** Small label tinted from the tonal ramps (Design/DESIGN_SYSTEM.md §2). */
export function Tag({
  variant = "neutral",
  children,
  className,
}: {
  variant?: TagVariant;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("tag", `tag-${variant}`, className)}>{children}</span>
  );
}
