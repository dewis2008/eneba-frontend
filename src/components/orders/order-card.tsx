"use client";

import Link from "next/link";
import { CheckoutTime, useCheckoutDeadline } from "@/components/checkout/checkout-deadline";
import { Button } from "@/components/ui/button";
import type { BuyerOrder } from "@/lib/api/checkout";
import { formatMinorMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { RevealKey } from "./reveal-key";

const statuses: Record<BuyerOrder["status"], string> = {
  pending: "Awaiting payment",
  expired: "Expired",
  confirmed: "Payment confirmed",
  fulfilled: "Fulfilled",
};

export function OrderCard({ order }: { order: BuyerOrder }) {
  const reservationEnded = useCheckoutDeadline(order.status === "pending" ? order.expires_at : undefined);
  const status = reservationEnded ? "expired" : order.status;
  const payable = status === "pending" || status === "confirmed";

  return (
    <article aria-labelledby={`order-${order.id}`} className="grid min-w-0 gap-4 rounded-xl border bg-card p-4 sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={`order-${order.id}`} className="text-xl font-bold">Order #{order.id}</h2>
            <span className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold",
              status === "fulfilled" || status === "confirmed"
                ? "border-primary/60 bg-primary/10 text-primary"
                : "border-border bg-background text-muted-foreground",
            )}>
              {statuses[status]}
            </span>
          </div>
          {order.fulfilled_at && (
            <p className="text-sm text-muted-foreground">Fulfilled <CheckoutTime value={order.fulfilled_at} /></p>
          )}
          {status === "pending" && (
            <p className="text-sm text-muted-foreground">Reservation expires <CheckoutTime value={order.expires_at} /></p>
          )}
          {status === "expired" && (
            <p className="text-sm text-muted-foreground">Reservation ended <CheckoutTime value={order.expires_at} /></p>
          )}
        </div>
        <dl className="grid gap-1">
          <dt className="text-sm text-muted-foreground">Order total</dt>
          <dd className="text-xl font-bold tabular-nums">{formatMinorMoney(order.total_minor, order.currency)}</dd>
        </dl>
      </header>
      {order.seller_orders.map((seller) => (
        <section
          key={seller.id}
          aria-labelledby={`order-${order.id}-seller-${seller.id}`}
          className="grid min-w-0 gap-2 border-t border-border/70 pt-4"
        >
          <h3 id={`order-${order.id}-seller-${seller.id}`} className="font-bold [overflow-wrap:anywhere]">{seller.seller_name}</h3>
          <ul role="list" className="grid gap-3">
            {seller.items.map((item) => (
              <li key={item.id} className="grid min-w-0 gap-3 rounded-xl border border-border/70 p-3 sm:p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="grid min-w-0 gap-1">
                    <h4 className="font-semibold [overflow-wrap:anywhere]">{item.product_name}</h4>
                    <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
                      {item.platform} · {item.region} · {item.edition}
                    </p>
                  </div>
                  <p className="text-sm tabular-nums">{item.quantity} × {formatMinorMoney(item.unit_price_minor, order.currency)}</p>
                </div>
                {order.status === "fulfilled" && item.keys && item.keys.length > 0 && (
                  <ul role="list" aria-label={`Digital keys for ${item.product_name}`} className="grid gap-2">
                    {item.keys.map((metadata, index) => (
                      <RevealKey
                        key={metadata.id}
                        orderId={order.id}
                        itemId={item.id}
                        productName={item.product_name}
                        metadata={metadata}
                        position={index + 1}
                      />
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {payable && (
        <div>
          <Button asChild>
            <Link href={`/checkout/${order.id}`}>{status === "confirmed" ? "Finish order" : "Continue to payment"}</Link>
          </Button>
        </div>
      )}
    </article>
  );
}
