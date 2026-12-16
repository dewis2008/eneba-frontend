"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "@/components/auth/session-provider";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { formatMinorMoney } from "@/lib/money";
import { CartLine } from "./cart-line";
import { useCart } from "./cart-provider";

export function CartView() {
  const { cart, ready, error, retry, update, remove, details } = useCart();
  const { session } = useSession();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function change(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try { await action(); } catch { setNotice("Couldn’t update your cart. Please try again."); }
    finally { setBusy(false); }
  }

  const totals = new Map<string, number>();
  for (const item of cart?.items ?? []) totals.set(item.currency, (totals.get(item.currency) ?? 0) + item.unit_price_minor * item.quantity);
  const count = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  if (error) return <Feedback title="The cart couldn’t be loaded" variant="error" announce><Button onClick={retry}>Try again</Button></Feedback>;
  if (!ready || !cart) return <p role="status">Loading your cart…</p>;
  if (!cart.items.length) return <section className="grid justify-items-start gap-4 bg-[#301078] p-6 sm:p-8"><h1 className="text-2xl font-bold">Your cart is empty</h1><p className="text-[#d5c6f3]">Find your next game in the catalog.</p><Button asChild><Link href="/catalog">Browse catalog</Link></Button></section>;

  return (
    <div className="grid gap-5">
      {notice && <Feedback title={notice} variant="error" announce />}
      <div className="grid min-w-0 items-start gap-5 wide:grid-cols-[minmax(0,1.8fr)_minmax(19rem,1fr)]">
        <section aria-labelledby="cart-title" className="min-w-0 bg-[#301078] p-4 sm:p-6">
          <h1 id="cart-title" className="mb-6 text-2xl font-bold">My cart</h1>
          <ul className="grid gap-3">{cart.items.map((item) => {
            const info = details[item.offer_id];
            return <CartLine key={item.id} item={item} name={item.product_name ?? info?.name} image={item.product_image_url ?? info?.image} seller={item.seller_name ?? info?.seller} disabled={busy} onSave={(id, quantity) => void change(() => update(id, quantity))} onRemove={(id) => void change(() => remove(id))} />;
          })}</ul>
        </section>
        <div className="grid min-w-0 gap-5">
          <section aria-labelledby="delivery-title" className="bg-[#301078] p-5 sm:p-6">
            <h2 id="delivery-title" className="text-xl font-bold">Where to find your order</h2>
            {session.status === "signed-in" ? <p className="mt-4 text-sm leading-6 text-[#d5c6f3]">Your digital products will be available in the orders section of your account.</p> : <p className="mt-4 text-sm leading-6 text-[#d5c6f3]">Sign in at checkout to access your digital products in your account.</p>}
          </section>
          <section aria-labelledby="summary-title" className="bg-[#301078]">
            <div className="grid gap-5 p-5 sm:p-6">
              <h2 id="summary-title" className="text-2xl font-bold">Summary</h2>
              {totals.size === 1 ? <Button asChild disabled={busy} className="h-12 w-full rounded-none bg-[#ffdc00] text-base font-bold text-black hover:bg-[#ffe647]"><Link href="/checkout" aria-disabled={busy} onClick={(event) => { if (busy) event.preventDefault(); }}>Proceed to checkout</Link></Button> : <p className="text-sm text-[#d5c6f3]">Checkout requires offers in a single currency.</p>}
              <div className="grid gap-2 text-sm">{[...totals].map(([currency, amount]) => <div key={currency} className="flex justify-between gap-4"><span>{count} {count === 1 ? "product" : "products"}{totals.size > 1 ? ` (${currency})` : ""}</span><span className="font-bold tabular-nums">{formatMinorMoney(amount, currency)}</span></div>)}</div>
            </div>
            <div className="border-t border-white/10 p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><h3 className="text-lg font-bold">Estimated total</h3><div className="text-right">{[...totals].map(([currency, amount]) => <p key={currency} className="text-2xl font-bold tabular-nums sm:text-3xl">{formatMinorMoney(amount, currency)}</p>)}</div></div><p className="mt-3 text-sm text-[#c5b2eb]">The final total is confirmed at checkout.</p></div>
          </section>
        </div>
      </div>
    </div>
  );
}
