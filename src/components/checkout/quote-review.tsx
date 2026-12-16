"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { ProductCover } from "@/components/catalog/product-cover";
import { useSession } from "@/components/auth/session-provider";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { placeOrder, quoteCart, type CheckoutQuote } from "@/lib/api/checkout";
import { ApiError } from "@/lib/api/types";
import { clearCheckoutAttempt, readCheckoutAttempt, saveCheckoutAttempt, type PendingCheckout } from "@/lib/checkout-attempt";
import { formatMinorMoney } from "@/lib/money";
import { CheckoutSteps } from "./checkout-steps";
import { CheckoutTime, useCheckoutDeadline } from "./checkout-deadline";

type Review =
  | { kind: "loading" }
  | { kind: "quote"; quote: CheckoutQuote }
  | { kind: "recovery"; attempt: PendingCheckout }
  | { kind: "error"; message: string };

function quoteFailure(error: unknown): Review {
  return {
    kind: "error",
    message: error instanceof ApiError && error.status === 409
      ? error.message
      : "Couldn’t load the checkout quote. Try again.",
  };
}

function QuoteDetails({ quote }: { quote: CheckoutQuote }) {
  const { cart, details } = useCart();
  return (
    <ul role="list" aria-label="Quoted offers" className="grid gap-3">
      {quote.items.map((item) => {
        const cartItem = cart?.items.find((line) => line.offer_id === item.offer_id);
        const name = item.product_name ?? cartItem?.product_name ?? details[item.offer_id]?.name;
        const image = cartItem?.product_image_url ?? details[item.offer_id]?.image ?? null;
        return (
          <li key={item.cart_item_id} className="flex min-w-0 items-start gap-4 rounded-xl border bg-card p-4">
            <ProductCover source={image} alt={name ? `${name} cover` : ""} className="w-16 sm:w-20" />
            <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-3">
              <div className="grid min-w-0 gap-1">
                <h2 className="font-semibold [overflow-wrap:anywhere]">{name ?? `Offer #${item.offer_id}`}</h2>
                {name && <p className="text-sm text-muted-foreground">Offer #{item.offer_id}</p>}
                <p className="text-sm text-muted-foreground">
                  {item.quantity} × {formatMinorMoney(item.unit_price_minor, quote.currency)}
                </p>
              </div>
              <p className="font-bold tabular-nums">{formatMinorMoney(item.quantity * item.unit_price_minor, quote.currency)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function BuyerQuoteReview({ buyerId }: { buyerId: number }) {
  const { refresh: refreshCart } = useCart();
  const router = useRouter();
  const [review, setReview] = useState<Review>({ kind: "loading" });
  const [notice, setNotice] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const locked = useRef(false);
  const mounted = useRef(false);
  const quote = review.kind === "quote" ? review.quote : undefined;
  const expired = useCheckoutDeadline(quote?.expires_at);

  useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();
    const start = window.setTimeout(() => {
      try {
        const previous = readCheckoutAttempt(buyerId);
        if (previous && "orderId" in previous) {
          router.replace(`/checkout/${previous.orderId}`);
          return;
        }
        if (previous) {
          setReview({ kind: "recovery", attempt: previous });
          return;
        }
      } catch {
        setReview({ kind: "error", message: "Checkout couldn’t access browser session storage. Reload to try again." });
        return;
      }

      void quoteCart(controller.signal).then(
        (result) => { if (!controller.signal.aborted) setReview({ kind: "quote", quote: result }); },
        (error: unknown) => { if (!controller.signal.aborted) setReview(quoteFailure(error)); },
      );
    }, 0);

    return () => {
      mounted.current = false;
      window.clearTimeout(start);
      controller.abort();
    };
  }, [buyerId, router]);

  async function refreshQuote() {
    setReview({ kind: "loading" });
    try {
      setReview({ kind: "quote", quote: await quoteCart() });
    } catch (error) {
      setReview(quoteFailure(error));
    }
  }

  async function submit() {
    if (locked.current) return;
    locked.current = true;
    setSubmitting(true);
    setNotice(undefined);

    try {
      if (quote && Date.parse(quote.expires_at) <= Date.now()) {
        setNotice("The quote expired. Review the refreshed total before placing your order.");
        await refreshQuote();
        return;
      }

      let attempt: PendingCheckout;
      try {
        const previous = readCheckoutAttempt(buyerId);
        if (previous && "orderId" in previous) {
          router.replace(`/checkout/${previous.orderId}`);
          return;
        }
        if (previous) {
          attempt = previous;
        } else if (review.kind === "recovery") {
          attempt = review.attempt;
          saveCheckoutAttempt(buyerId, attempt);
        } else if (quote) {
          attempt = { token: quote.quote_token, key: crypto.randomUUID() };
          saveCheckoutAttempt(buyerId, attempt);
        } else {
          return;
        }
      } catch {
        setNotice("Checkout couldn’t save this attempt. Enable browser session storage and try again.");
        return;
      }

      setReview({ kind: "recovery", attempt });
      try {
        const order = await placeOrder(attempt.token, attempt.key);
        await refreshCart();
        try {
          saveCheckoutAttempt(buyerId, { orderId: order.id });
        } catch {
          // The original pair can still recover the order if the handoff is interrupted.
        }
        if (mounted.current) router.replace(`/checkout/${order.id}`);
      } catch (error) {
        if (error instanceof ApiError && (error.status === 409 || error.status === 422)) {
          try {
            clearCheckoutAttempt(buyerId);
          } catch {
            setNotice("Checkout couldn’t clear the rejected attempt. Check browser session storage and try again.");
            return;
          }
          if (mounted.current) {
            setNotice("The previous quote was rejected. Review the latest quote or return to your cart.");
            await refreshQuote();
          }
        } else if (!(error instanceof ApiError && error.status === 401)) {
          setNotice("Couldn’t confirm whether the order was placed. Retry the same attempt to recover it.");
        }
      }
    } finally {
      locked.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-w-0 gap-5">
      <CheckoutSteps current="Review & payment" />
      {notice && <Feedback title={notice} announce />}
      {review.kind === "loading" && <p role="status" className="text-muted-foreground">Getting your checkout quote…</p>}
      {review.kind === "error" && (
        <div className="grid justify-items-start gap-4">
          <Feedback title={review.message} variant="error" announce />
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => void refreshQuote()}>Refresh quote</Button>
            <Button asChild variant="outline"><Link href="/cart">Back to cart</Link></Button>
          </div>
        </div>
      )}
      {review.kind === "recovery" && (
        <div className="grid justify-items-start gap-4">
          <Feedback title={submitting ? "Checking your order…" : "Recover your order attempt"} announce>
            {submitting ? "We’re waiting for the order result." : "Use the same attempt to check whether the order was placed."}
          </Feedback>
          <Button type="button" pending={submitting} onClick={submit}>Recover order</Button>
        </div>
      )}
      {quote && (
        <div className="grid min-w-0 items-start gap-5 wide:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
          <QuoteDetails quote={quote} />
          <section aria-labelledby="checkout-total" className="grid gap-3 rounded-xl border bg-card p-5">
            <h2 id="checkout-total" className="text-lg font-bold">Order total</h2>
            <p className="text-2xl font-bold tabular-nums">{formatMinorMoney(quote.total_minor, quote.currency)}</p>
            <p className="text-sm text-muted-foreground">
              {expired ? "This quote has expired." : <>Quote expires <CheckoutTime value={quote.expires_at} />.</>}
            </p>
            <Button type="button" pending={submitting} onClick={expired ? refreshQuote : submit}>
              {expired ? "Refresh quote" : "Place order"}
            </Button>
            <Button asChild variant="outline"><Link href="/cart">Back to cart</Link></Button>
          </section>
        </div>
      )}
    </div>
  );
}

export function QuoteReview() {
  const { session } = useSession();
  return session.status === "signed-in" ? <BuyerQuoteReview key={session.account.id} buyerId={session.account.id} /> : null;
}
