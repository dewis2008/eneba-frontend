"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "./button";
import { Feedback } from "./feedback";

export function RetryPanel({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="space-y-3 rounded-xl border bg-card p-4 sm:p-6">
      <Feedback tone="error">{message}</Feedback>
      <Button variant="outline" onClick={onRetry ?? (() => window.location.reload())}>
        <RotateCcw aria-hidden="true" /> Try again
      </Button>
    </div>
  );
}
