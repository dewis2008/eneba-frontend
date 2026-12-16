import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type FeedbackProps = {
  title: string;
  children?: ReactNode;
  variant?: "info" | "error";
  announce?: boolean;
};

export function Feedback({ title, children, variant = "info", announce = false }: FeedbackProps) {
  return (
    <div
      role={announce ? (variant === "error" ? "alert" : "status") : undefined}
      className={cn("rounded-lg border bg-card p-4", variant === "error" && "border-destructive")}
    >
      <p className={cn("font-semibold", variant === "error" && "text-destructive")}>{title}</p>
      {children && <div className="mt-1 text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
