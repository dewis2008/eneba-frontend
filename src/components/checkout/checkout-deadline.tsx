"use client";

import { useEffect, useState } from "react";

export function useCheckoutDeadline(deadline: string | undefined): boolean {
  const [expired, setExpired] = useState<string>();

  useEffect(() => {
    if (!deadline) return;
    const timeout = window.setTimeout(
      () => setExpired(deadline),
      Math.max(0, Date.parse(deadline) - Date.now()),
    );
    return () => window.clearTimeout(timeout);
  }, [deadline]);

  return Boolean(deadline && expired === deadline);
}

export function CheckoutTime({ value }: { value: string }) {
  return (
    <time dateTime={value}>
      {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))}
    </time>
  );
}
