import "client-only";

export type PendingCheckout = { token: string; key: string };
type CheckoutAttempt = PendingCheckout | { orderId: number };

function storageKey(buyerId: number): string {
  return `marketplace:checkout:${buyerId}`;
}

export function readCheckoutAttempt(buyerId: number): CheckoutAttempt | undefined {
  const raw = sessionStorage.getItem(storageKey(buyerId));
  if (!raw) return;

  let attempt: Partial<PendingCheckout & { orderId: number }> | null;
  try {
    attempt = JSON.parse(raw);
  } catch {
    return;
  }

  if (typeof attempt?.orderId === "number" && Number.isSafeInteger(attempt.orderId) && attempt.orderId > 0) {
    return { orderId: attempt.orderId };
  }
  if (typeof attempt?.token === "string" && attempt.token && typeof attempt.key === "string" && attempt.key) {
    return { token: attempt.token, key: attempt.key };
  }
}

export function saveCheckoutAttempt(buyerId: number, attempt: CheckoutAttempt): void {
  sessionStorage.setItem(storageKey(buyerId), JSON.stringify(attempt));
}

export function clearCheckoutAttempt(buyerId: number): void {
  sessionStorage.removeItem(storageKey(buyerId));
}
