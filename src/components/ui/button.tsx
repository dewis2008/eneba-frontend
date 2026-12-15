import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const primary = "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active";

const buttonVariants = cva(
  "inline-flex min-h-[var(--target-size)] shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent text-control whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:border-dashed disabled:border-border disabled:bg-muted disabled:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary,
        default: primary,
        secondary: "bg-secondary text-secondary-foreground hover:bg-accent",
        outline: "border-border text-foreground hover:bg-accent",
        ghost: "text-foreground hover:bg-accent",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/85",
      },
      size: {
        default: "px-4",
        icon: "w-[var(--target-size)]",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

function Button({
  asChild = false,
  className,
  type = "button",
  variant,
  size,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot.Root : "button";
  return (
    <Component
      data-slot="button"
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
