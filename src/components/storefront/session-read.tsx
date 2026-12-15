"use client";

import { useEffect, useState, type ReactNode } from "react";
import { browserRequest } from "@/lib/api/browser";
import { ApiError, type ApiPath } from "@/lib/api/contracts";
import { Feedback } from "@/components/ui/feedback";
import { RetryPanel } from "@/components/ui/retry-panel";
import { Skeleton } from "@/components/ui/states";

type ReadState<T> =
  | { kind: "loading" }
  | { kind: "success"; data: T }
  | { kind: "signed-out" | "forbidden" | "failed" };

export function SessionRead<T>({ path, label, signedOut, children }: {
  path: ApiPath;
  label: string;
  signedOut: ReactNode;
  children: (data: T) => ReactNode;
}) {
  const [state, setState] = useState<ReadState<T>>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void browserRequest<T>(path, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setState({ kind: "success", data });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.failure.kind === "session") {
          setState({ kind: "signed-out" });
        } else if (error instanceof ApiError && error.failure.kind === "http" && error.failure.status === 403) {
          setState({ kind: "forbidden" });
        } else {
          setState({ kind: "failed" });
        }
      },
    );
    return () => controller.abort();
  }, [path, attempt]);

  if (state.kind === "success") return children(state.data);
  if (state.kind === "signed-out") return signedOut;
  if (state.kind === "forbidden") return <Feedback tone="warning">Check that your account has access and your email is verified.</Feedback>;
  if (state.kind === "failed") {
    return <RetryPanel message={`We couldn’t load ${label}.`} onRetry={() => {
      setState({ kind: "loading" });
      setAttempt((value) => value + 1);
    }} />;
  }
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading {label}</span>
      <Skeleton className="h-28 w-full" />
    </div>
  );
}
