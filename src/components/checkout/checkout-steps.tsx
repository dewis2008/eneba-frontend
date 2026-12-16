import { Fragment } from "react";
import { cn } from "@/lib/utils";

const steps = ["Cart", "Review & payment", "Confirmation"] as const;

export function CheckoutSteps({ current }: { current: (typeof steps)[number] }) {
  const activeIndex = steps.indexOf(current);

  return (
    <ol aria-label="Checkout progress" className="flex items-center gap-2 text-sm font-semibold sm:gap-4">
      {steps.map((step, index) => (
        <Fragment key={step}>
          {index > 0 && <li aria-hidden="true" className={cn("h-px flex-1", index <= activeIndex ? "bg-[#23c49f]" : "bg-white/25")} />}
          <li aria-current={index === activeIndex ? "step" : undefined} className={cn("flex shrink-0 items-center gap-2", index <= activeIndex ? "text-[#57e0bd]" : "text-[#c6b6e8]")}>
            <span className={cn("grid size-8 place-items-center rounded-full", index <= activeIndex ? "bg-[#23c49f] text-white" : "bg-white/20")}>{index + 1}</span>
            <span className={cn(index === 2 && "sr-only sm:not-sr-only")}>{step}</span>
          </li>
        </Fragment>
      ))}
    </ol>
  );
}
