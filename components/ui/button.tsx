import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

/**
 * Nocturne button variants (Design/DESIGN_SYSTEM.md §1.9, §2): the primary is
 * an accent outline on transparent — never a solid fill — at radius-md.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-transparent font-heading text-sm font-medium leading-tight transition-colors outline-none select-none focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "border-accent text-accent hover:bg-accent/12 active:bg-accent/22",
        secondary:
          "border-divider text-text hover:bg-[color-mix(in_srgb,var(--color-text)_7%,transparent)] active:bg-[color-mix(in_srgb,var(--color-text)_14%,transparent)]",
        ghost:
          "px-1 text-accent hover:bg-accent/10 active:bg-accent/18",
        destructive:
          "border-critical text-critical hover:bg-critical/12 active:bg-critical/22",
      },
      size: {
        default: "px-[10px] py-[6px]",
        icon: "size-9 p-0",
        block: "w-full px-[10px] py-[6px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

/**
 * Button — renders a `<button>`, or its single child via `asChild` (for links).
 */
function Button({
  className,
  variant = "primary",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };