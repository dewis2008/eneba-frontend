"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { getCart, removeCartItem, updateCartItem, type Cart } from "@/lib/api/cart";
import { ApiError } from "@/lib/api/types";
import { formatMinorMoney } from "@/lib/money";
import { CartLine } from "./cart-line";

type Change = { action: "save"; id: number; quantity: number } | { action: "remove"; id: number };
type Notice = { kind: "success" | "error"; message: string };

export function CartView() {
  const [cart, setCart] = useState<Cart>();
  const [notice, setNotice] = useState<Notice>();
  const [readError, setReadError] = useState(false);
  const [busy, setBusy] = useState<Change | "refresh">();
  const locked = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    void getCart(controller.signal).then(
      (result) => { if (!controller.signal.aborted) setCart(result); },
      (error: unknown) => {
        if (!controller.signal.aborted && !(error instanceof ApiError && error.status === 401)) {
          setReadError(true);
        }
      },
    );
    return () => controller.abort();
  }, []);

  async function refresh() {
    try {
      setCart(await getCart());
      setReadError(false);
      return true;
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) setReadError(true);
      return false;
    }
  }

  async function retryRead() {
    if (locked.current) return;
    locked.current = true;
    setBusy("refresh");
    await refresh();
    locked.current = false;
    setBusy(undefined);
  }

  async function apply(change: Change) {
    if (locked.current) return;
    locked.current = true;
    setBusy(change);
    setNotice(undefined);

    try {
      if (change.action === "save") {
        setCart(await updateCartItem(change.id, change.quantity));
        setNotice({ kind: "success", message: "Quantity updated." });
      } else {
        await removeCartItem(change.id);
        setCart((current) => current && { ...current, items: current.items.filter((item) => item.id !== change.id) });
        setNotice({ kind: "success", message: "Offer removed." });
        await refresh();
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setNotice({ kind: "error", message: "This offer is no longer in your cart." });
        await refresh();
      } else if (error instanceof ApiError && error.status === 422) {
        setNotice({ kind: "error", message: error.errors?.quantity?.[0] ?? "The cart change was rejected." });
      } else if (!(error instanceof ApiError && error.status === 401)) {
        setNotice({ kind: "error", message: "Couldn’t confirm the cart change." });
        await refresh();
      }
    } finally {
      locked.current = false;
      setBusy(undefined);
    }
  }

  const subtotals = new Map<string, number>();
  for (const item of cart?.items ?? []) {
    subtotals.set(item.currency, (subtotals.get(item.currency) ?? 0) + item.unit_price_minor * item.quantity);
  }

  return (
    <div className="grid min-w-0 gap-4">
      {readError && (
        <Feedback title="The cart couldn’t be refreshed" variant="error" announce>
          <Button type="button" variant="outline" pending={busy === "refresh"} disabled={Boolean(busy)} onClick={retryRead}>
            Try again
          </Button>
        </Feedback>
      )}
      {notice && (
        <Feedback title={notice.message} variant={notice.kind === "error" ? "error" : "info"} announce />
      )}
      {!cart && !readError && <p role="status" className="text-muted-foreground">Loading your cart…</p>}
      {cart?.items.length === 0 && (
        <div className="grid justify-items-start gap-4 rounded-xl border bg-card p-5 sm:p-8">
          <h2 className="text-xl font-bold">Your cart is empty</h2>
          <Button asChild><Link href="/catalog">Browse catalog</Link></Button>
        </div>
      )}
      {cart && cart.items.length > 0 && (
        <div className="grid min-w-0 items-start gap-5 wide:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
          <section aria-labelledby="cart-offers" className="grid min-w-0 gap-3">
            <h2 id="cart-offers" className="text-lg font-semibold">Offers in your cart</h2>
            <ul role="list" aria-labelledby="cart-offers" className="grid min-w-0 gap-3">
              {cart.items.map((item) => (
                <CartLine
                  key={item.id}
                  item={item}
                  disabled={Boolean(busy) || readError}
                  pendingAction={busy && busy !== "refresh" && busy.id === item.id ? busy.action : undefined}
                  onSave={(id, quantity) => void apply({ action: "save", id, quantity })}
                  onRemove={(id) => void apply({ action: "remove", id })}
                />
              ))}
            </ul>
          </section>
          <section aria-labelledby="cart-subtotal" className="grid gap-3 rounded-xl border bg-card p-5">
            <h2 id="cart-subtotal" className="text-lg font-bold">
              {subtotals.size === 1 ? "Estimated subtotal" : "Estimated subtotals"}
            </h2>
            <dl className="grid gap-2">
              {[...subtotals].map(([currency, amount]) => (
                <div key={currency} className="flex flex-wrap items-baseline justify-between gap-2">
                  <dt className="text-sm text-muted-foreground">{currency}</dt>
                  <dd className="text-xl font-bold tabular-nums">{formatMinorMoney(amount, currency)}</dd>
                </div>
              ))}
            </dl>
            {subtotals.size === 1 && !busy && !readError && (
              <Button asChild><Link href="/checkout">Continue to checkout</Link></Button>
            )}
            {subtotals.size > 1 && (
              <p className="text-sm text-muted-foreground">Checkout requires offers in a single currency.</p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
