import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent text-sm font-bold whitespace-nowrap transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-55 aria-busy:cursor-progress aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground enabled:hover:bg-primary-hover [&:any-link]:hover:bg-primary-hover",
        outline: "border-input bg-transparent text-foreground hover:bg-muted aria-expanded:bg-muted",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "text-foreground hover:bg-muted aria-expanded:bg-muted",
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "px-4",
        xs: "px-2 text-xs",
        sm: "px-3",
        lg: "min-h-12 px-5 text-base",
        icon: "min-w-11",
        "icon-xs": "min-w-11 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "min-w-11 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "min-h-12 min-w-12 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & (
    | { asChild?: false; pending?: boolean }
    | { asChild: true; pending?: never }
  );

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  pending = false,
  disabled,
  ...props
}: ButtonProps) {
  const styling = {
    "data-slot": "button",
    "data-variant": variant,
    "data-size": size,
    className: cn(buttonVariants({ variant, size, className })),
  };

  if (asChild) {
    return <Slot.Root {...styling} {...props} />;
  }

  return (
    <button
      {...styling}
      {...props}
      disabled={disabled || pending}
      aria-busy={pending || props["aria-busy"]}
    />
  );
}

export { Button, buttonVariants };
