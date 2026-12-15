import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";

const feedback = {
  success: { Icon: CircleCheck, label: "Success", className: "text-success" },
  warning: { Icon: TriangleAlert, label: "Warning", className: "text-warning" },
  error: { Icon: CircleAlert, label: "Error", className: "text-destructive" },
};

export function Feedback({ tone, children }: { tone: keyof typeof feedback; children: ReactNode }) {
  const { Icon, label, className } = feedback[tone];
  return (
    <div role={tone === "error" ? "alert" : undefined} className="flex items-start gap-3 rounded-lg border bg-card p-3 text-control">
      <Icon aria-hidden="true" className={`size-5 shrink-0 ${className}`} />
      <p><strong className={className}>{label}.</strong> {children}</p>
    </div>
  );
}

export function Confirmation({ message }: { message?: string }) {
  return <div role="status" aria-live="polite" aria-atomic="true">{message && <Feedback tone="success">{message}</Feedback>}</div>;
}
