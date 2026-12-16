"use client";

import Link from "next/link";
import { Clock3, CreditCard, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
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
  const { refresh: refreshCart } = useCart();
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
    void refreshCart();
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
  }, [buyerId, orderId, refreshCart]);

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
    <div className="grid min-w-0 gap-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Order checkout</h1>
      <CheckoutSteps current="Review & payment" />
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
        <div className="grid min-w-0 items-start gap-5 wide:grid-cols-[minmax(0,1.8fr)_minmax(19rem,1fr)]">
          <section aria-labelledby="payment-title" className="bg-[#301078] p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center bg-[#452094] text-[#80e6e2]"><CreditCard aria-hidden="true" /></span>
              <div><p className="text-sm font-semibold text-[#c5b2eb]">Order #{order.id}</p><h2 id="payment-title" className="mt-1 text-2xl font-bold">{order.status === "confirmed" ? "Complete your order" : "Payment"}</h2></div>
            </div>
            {order.status === "confirmed" ? (
              <div className="mt-7 bg-[#281068] p-5"><p className="font-semibold">Payment confirmed</p><p className="mt-2 text-sm leading-6 text-[#d5c6f3]">Finish your order to complete delivery.</p></div>
            ) : (
              <div className="mt-7 bg-[#281068] p-5">
                <div className="flex items-center gap-2 font-semibold"><ShieldCheck size={20} aria-hidden="true" className="text-[#80e6e2]" /> Demo payment</div>
                <p className="mt-2 text-sm leading-6 text-[#d5c6f3]">This is a demo payment. No money will be charged.</p>
              </div>
            )}
            {order.status === "pending" && <p className="mt-5 flex items-center gap-2 text-sm text-[#d5c6f3]"><Clock3 size={17} aria-hidden="true" /> <span>Reservation expires <CheckoutTime value={order.expires_at} />.</span></p>}
            {notice && <div className="mt-5"><Feedback title={notice} variant="error" announce /></div>}
          </section>
          <section aria-labelledby="payment-summary" className="bg-[#301078]">
            <div className="grid gap-5 p-5 sm:p-6">
              <h2 id="payment-summary" className="text-2xl font-bold">Summary</h2>
              <div className="flex justify-between gap-3 text-sm text-[#d5c6f3]"><span>Order</span><span className="font-semibold text-white">#{order.id}</span></div>
            </div>
            <div className="grid gap-5 border-t border-white/10 p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-3"><span className="font-bold">Total</span><span className="text-3xl font-bold tabular-nums">{formatMinorMoney(order.total_minor, order.currency)}</span></div>
              <Button type="button" className="h-12 w-full rounded-none bg-[#ffdc00] text-base font-bold text-black hover:bg-[#ffe647]" pending={busy === "payment"} disabled={Boolean(busy)} onClick={pay}>
                {busy === "payment" ? "Checking payment…" : order.status === "confirmed" ? "Finish order" : "Simulate payment"}
              </Button>
              <p className="text-sm leading-6 text-[#c5b2eb]">Your digital products will be available in your orders after payment.</p>
            </div>
          </section>
        </div>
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
