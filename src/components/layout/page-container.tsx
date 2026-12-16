import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function PageContainer({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[calc(var(--container-page)+2*var(--spacing-page-gutter))] px-page-gutter", className)}
      {...props}
    />
  );
}
