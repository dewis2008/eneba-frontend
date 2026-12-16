"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSession } from "@/components/auth/session-provider";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { getOrder, getPaymentReceipt, simulatePayment, type OrderRecord, type PaymentReceipt } from "@/lib/api/checkout";
import { ApiError } from "@/lib/api/types";
import { clearCheckoutAttempt, readCheckoutAttempt } from "@/lib/checkout-attempt";
import { formatMinorMoney } from "@/lib/money";
import { CheckoutSteps } from "./checkout-steps";
import { CheckoutTime, useCheckoutDeadline } from "./checkout-deadline";
import { OrderConfirmation } from "./order-confirmation";

type PaymentView = {
  order: OrderRecord;
  receipt?: PaymentReceipt;
  receiptUnavailable?: boolean;
};

async function readPaymentView(orderId: number, signal?: AbortSignal): Promise<PaymentView> {
  const order = await getOrder(orderId, signal);
  if (!order.confirmed_payment_id) return { order };

  try {
    const receipt = await getPaymentReceipt(orderId, order.confirmed_payment_id, signal);
    return { order, receipt };
  } catch (error) {
    if (signal?.aborted || (error instanceof ApiError && error.status === 401)) throw error;
    return { order, receiptUnavailable: true };
  }
}

function finishHandoff(buyerId: number, orderId: number) {
  try {
    const previous = readCheckoutAttempt(buyerId);
    if (previous && "orderId" in previous && previous.orderId === orderId) clearCheckoutAttempt(buyerId);
  } catch {
    // An order can still be opened directly when browser storage is unavailable.
  }
}

function BuyerPaymentPanel({ orderId, buyerId }: { orderId: number; buyerId: number }) {
  const [view, setView] = useState<PaymentView>();
  const [problem, setProblem] = useState<"missing" | "load">();
  const [notice, setNotice] = useState<string>();
  const [busy, setBusy] = useState<"payment" | "refresh">();
  const locked = useRef(false);
  const order = view?.order;
  const deadline = order?.status === "pending" ? order.expires_at : undefined;
  const pastDeadline = useCheckoutDeadline(deadline);
  const expired = order?.status === "expired" || pastDeadline;

  useEffect(() => {
    const controller = new AbortController();
    void readPaymentView(orderId, controller.signal).then(
      (result) => {
        if (controller.signal.aborted) return;
        finishHandoff(buyerId, orderId);
        setView(result);
      },
      (error: unknown) => {
        if (controller.signal.aborted || (error instanceof ApiError && error.status === 401)) return;
        if (error instanceof ApiError && error.status === 404) {
          finishHandoff(buyerId, orderId);
          setProblem("missing");
        } else {
          setProblem("load");
        }
      },
    );
    return () => controller.abort();
  }, [buyerId, orderId]);

  async function refresh() {
    try {
      const result = await readPaymentView(orderId);
      finishHandoff(buyerId, orderId);
      setView(result);
      setProblem(undefined);
      return result;
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        finishHandoff(buyerId, orderId);
        setProblem("missing");
        setView(undefined);
      } else if (!(error instanceof ApiError && error.status === 401) && !view) {
        setProblem("load");
      }
    }
  }

  async function refreshDetails() {
    if (locked.current) return;
    locked.current = true;
    setBusy("refresh");
    await refresh();
    locked.current = false;
    setBusy(undefined);
  }

  async function pay() {
    if (!order || locked.current) return;
    if (deadline && Date.parse(deadline) <= Date.now()) {
      await refreshDetails();
      return;
    }

    locked.current = true;
    setBusy("payment");
    setNotice(undefined);
    try {
      const receipt = await simulatePayment(orderId);
      if (receipt.status === "paid") {
        setView({ order: { ...order, status: "fulfilled", confirmed_payment_id: receipt.id }, receipt });
      } else {
        const updated = await refresh();
        if (updated?.order.status !== "fulfilled") setNotice("Payment couldn’t be confirmed. Retry on this order.");
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return;
      const updated = await refresh();
      if (updated?.order.status !== "fulfilled") {
        setNotice(error instanceof ApiError && error.status === 409
          ? error.message
          : "Payment couldn’t be confirmed. Retry on this order.");
      }
    } finally {
      locked.current = false;
      setBusy(undefined);
    }
  }

  if (order?.status === "fulfilled") {
    return (
      <OrderConfirmation
        order={order}
        receipt={view?.receipt}
        onRefreshReceipt={view?.receiptUnavailable ? refreshDetails : undefined}
        refreshing={busy === "refresh"}
      />
    );
  }

  return (
    <div className="grid min-w-0 justify-items-start gap-5">
      <CheckoutSteps current="Payment" />
      {problem === "missing" ? (
        <>
          <Feedback title="This order is unavailable" variant="error" announce />
          <Button asChild><Link href="/catalog">Browse catalog</Link></Button>
        </>
      ) : problem === "load" ? (
        <>
          <Feedback title="The order couldn’t be loaded" variant="error" announce />
          <Button type="button" pending={busy === "refresh"} onClick={refreshDetails}>Try again</Button>
        </>
      ) : !order ? (
        <p role="status" className="text-muted-foreground">Loading your order…</p>
      ) : expired ? (
        <>
          <Feedback title={`Order #${order.id} expired`} announce>
            Select offers from the catalog to place a new order.
          </Feedback>
          <Button asChild><Link href="/catalog">Browse catalog</Link></Button>
        </>
      ) : (
        <section aria-labelledby="payment-title" className="grid w-full max-w-xl gap-4 rounded-xl border bg-card p-5 sm:p-8">
          <h2 id="payment-title" className="text-xl font-bold">Order #{order.id}</h2>
          <p className="text-2xl font-bold tabular-nums">{formatMinorMoney(order.total_minor, order.currency)}</p>
          {order.status === "confirmed" ? (
            <p className="text-sm text-muted-foreground">Payment confirmed. Finish the order to complete delivery.</p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">Reservation expires <CheckoutTime value={order.expires_at} />.</p>
              <p className="text-sm text-muted-foreground">This is a demo payment. No money will be charged.</p>
            </>
          )}
          {notice && <Feedback title={notice} variant="error" announce />}
          <Button type="button" pending={busy === "payment"} disabled={Boolean(busy)} onClick={pay}>
            {busy === "payment" ? "Checking payment…" : order.status === "confirmed" ? "Finish order" : "Simulate payment"}
          </Button>
        </section>
      )}
    </div>
  );
}

export function PaymentPanel({ orderId }: { orderId: number }) {
  const { session } = useSession();
  return session.status === "signed-in"
    ? <BuyerPaymentPanel key={`${session.account.id}:${orderId}`} buyerId={session.account.id} orderId={orderId} />
    : null;
}
