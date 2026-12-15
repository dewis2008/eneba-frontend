import type { ReactNode } from "react";
import { PackageSearch } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div className="flex items-start gap-4 rounded-xl border bg-card p-4 sm:p-6">
      <PackageSearch aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-muted-foreground" />
      <div>
        <h2 className="text-card-title font-semibold">{title}</h2>
        <p className="mt-1 text-body text-muted-foreground">{message}</p>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={cn("rounded-lg bg-raised motion-safe:animate-pulse", className)} />;
}
