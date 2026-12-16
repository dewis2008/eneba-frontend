"use client";

import Link from "next/link";
import { Store } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { ProductCover } from "@/components/catalog/product-cover";
import { CheckoutTime, useCheckoutDeadline } from "@/components/checkout/checkout-deadline";
import { Button } from "@/components/ui/button";
import type { BuyerOrder } from "@/lib/api/checkout";
import { formatMinorMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { RevealKey } from "./reveal-key";

const statuses: Record<BuyerOrder["status"], string> = {
  pending: "Awaiting payment", expired: "Expired", confirmed: "Payment confirmed", fulfilled: "Fulfilled",
};

export function OrderCard({ order }: { order: BuyerOrder }) {
  const { details } = useCart();
  const reservationEnded = useCheckoutDeadline(order.status === "pending" ? order.expires_at : undefined);
  const status = reservationEnded ? "expired" : order.status;
  const payable = status === "pending" || status === "confirmed";

  return (
    <article aria-labelledby={`order-${order.id}`} className="min-w-0 overflow-hidden bg-[#301078]">
      <header className="flex flex-wrap items-start justify-between gap-5 border-b border-white/10 p-5 sm:px-7 sm:py-6">
        <div className="grid gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id={`order-${order.id}`} className="text-xl font-bold">Order #{order.id}</h2>
            <span className={cn("px-2.5 py-1 text-xs font-bold", status === "fulfilled" || status === "confirmed" ? "bg-[#1bbf9d]/15 text-[#71e5c5]" : status === "expired" ? "bg-white/10 text-[#d5c6f3]" : "bg-[#ffdc00]/15 text-[#ffdc00]")}>{statuses[status]}</span>
          </div>
          {order.fulfilled_at && <p className="text-sm text-[#c5b2eb]">Fulfilled <CheckoutTime value={order.fulfilled_at} /></p>}
          {status === "pending" && <p className="text-sm text-[#c5b2eb]">Reservation expires <CheckoutTime value={order.expires_at} /></p>}
          {status === "expired" && <p className="text-sm text-[#c5b2eb]">Reservation ended <CheckoutTime value={order.expires_at} /></p>}
        </div>
        <dl className="text-right"><dt className="text-sm text-[#c5b2eb]">Order total</dt><dd className="mt-1 text-xl font-bold tabular-nums">{formatMinorMoney(order.total_minor, order.currency)}</dd></dl>
      </header>
      <div className="grid gap-6 p-5 sm:p-7">
        {order.seller_orders.map((seller) => (
          <section key={seller.id} aria-labelledby={`order-${order.id}-seller-${seller.id}`} className="grid min-w-0 gap-3">
            <h3 id={`order-${order.id}-seller-${seller.id}`} className="flex items-center gap-2 text-sm font-semibold text-[#d5c6f3] [overflow-wrap:anywhere]"><Store size={17} aria-hidden="true" /> Sold by {seller.seller_name}</h3>
            <ul className="grid gap-3">
              {seller.items.map((item) => (
                <li key={item.id} className="flex min-w-0 items-start gap-4 bg-[#281068] p-3 sm:gap-5 sm:p-4">
                  <ProductCover source={item.product_image_url ?? details[item.offer_id]?.image ?? null} alt={`${item.product_name} cover`} className="w-16 sm:w-24" />
                  <div className="grid min-w-0 flex-1 gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="grid min-w-0 gap-1"><h4 className="font-bold [overflow-wrap:anywhere]">{item.product_name}</h4><p className="text-sm text-[#c5b2eb] [overflow-wrap:anywhere]">{item.platform} · {item.region} · {item.edition}</p><p className="text-sm text-[#c5b2eb]">Digital product</p></div>
                      <p className="text-sm font-semibold tabular-nums">{item.quantity} × {formatMinorMoney(item.unit_price_minor, order.currency)}</p>
                    </div>
                    {order.status === "fulfilled" && item.keys && item.keys.length > 0 && <ul aria-label={`Digital keys for ${item.product_name}`} className="grid gap-2">{item.keys.map((metadata, index) => <RevealKey key={metadata.id} orderId={order.id} itemId={item.id} productName={item.product_name} metadata={metadata} position={index + 1} />)}</ul>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {payable && <div><Button asChild className="h-11 rounded-none bg-[#ffdc00] px-6 font-bold text-black hover:bg-[#ffe647]"><Link href={`/checkout/${order.id}`}>{status === "confirmed" ? "Finish order" : "Continue to payment"}</Link></Button></div>}
      </div>
    </article>
  );
}
