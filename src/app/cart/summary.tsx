"use client";

import Link from "next/link";
import { formatMoney, type Resource } from "@/lib/api/contracts";
import { SessionRead } from "@/components/storefront/session-read";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";

type Cart = {
  items: { id: number; offer_id: number; quantity: number; unit_price_minor: number; currency: string }[];
};

export function CartSummary() {
  const browse = <Button asChild variant="outline"><Link href="/catalog">Browse games</Link></Button>;
  return (
    <SessionRead<Resource<Cart>> path="/api/cart" label="your cart" signedOut={<EmptyState title="You’re signed out" message="Your cart items appear here when you have an active session." action={browse} />}>
      {({ data: { items } }) => items.length === 0 ? (
        <EmptyState title="Your cart is empty" message="Browse the catalog to find your next game." action={browse} />
      ) : (
        <ul className="divide-y rounded-xl border bg-card px-4 sm:px-6">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-4">
              <div><h2 className="text-card-title font-semibold">Offer {item.offer_id}</h2><p className="text-meta text-muted-foreground">Quantity {item.quantity}</p></div>
              <p className="price font-semibold">{formatMoney(item.unit_price_minor, item.currency, "en")} each</p>
            </li>
          ))}
        </ul>
      )}
    </SessionRead>
  );
}
