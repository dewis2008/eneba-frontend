import { cn } from "@/lib/utils";

const steps = ["Review", "Payment", "Confirmation"] as const;

export function CheckoutSteps({ current }: { current: (typeof steps)[number] }) {
  return (
    <ol aria-label="Checkout progress" role="list" className="flex flex-wrap gap-2 text-sm">
      {steps.map((step) => (
        <li
          key={step}
          aria-current={step === current ? "step" : undefined}
          className={cn(
            "rounded-lg border px-3 py-2 font-semibold",
            step === current ? "border-primary/75 bg-primary/10 text-primary" : "border-border/65 text-muted-foreground",
          )}
        >
          {step}
        </li>
      ))}
    </ol>
  );
}
