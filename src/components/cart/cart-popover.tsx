"use client";

import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useEffect, useState } from "react";
import { ProductCover } from "@/components/catalog/product-cover";
import { formatMinorMoney } from "@/lib/money";
import { useCart } from "./cart-provider";

export function CartPopover() {
  const { cart, details, ready, error, retry, update, remove } = useCart();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => { const show = () => setOpen(true); window.addEventListener("marketplace:open-cart", show); return () => window.removeEventListener("marketplace:open-cart", show); }, []);
  async function change(action: () => Promise<void>) { setBusy(true); setMessage(""); try { await action(); } catch { setMessage("Couldn’t update your cart. Please try again."); } finally { setBusy(false); } }
  const totals = new Map<string, number>();
  for (const item of cart?.items ?? []) totals.set(item.currency, (totals.get(item.currency) ?? 0) + item.unit_price_minor * item.quantity);
  const count = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger asChild><button type="button" aria-label={`Cart${count ? `, ${count} items` : ""}`} className="relative inline-flex size-11 items-center justify-center rounded-md hover:text-[#ffdc00]"><ShoppingCart size={26} strokeWidth={1.6} />{count > 0 && <span className="absolute right-0 top-0 grid min-w-5 place-items-center rounded-full bg-[#e23351] px-1 text-xs font-bold text-white">{count}</span>}</button></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-black/55" />
      <Dialog.Content aria-describedby={undefined} className="fixed right-3 top-18 z-50 flex max-h-[calc(100dvh-5rem)] w-[min(28rem,calc(100vw-1.5rem))] flex-col bg-[#5020c4] text-white shadow-2xl wide:right-[max(1rem,calc((100vw-87rem)/2+7rem))] wide:top-23">
        <div className="flex items-center justify-between border-b border-white/15 p-5"><Dialog.Title className="text-2xl font-bold">My shopping cart</Dialog.Title><Dialog.Close aria-label="Close cart" className="rounded p-1 hover:bg-white/10"><X /></Dialog.Close></div>
        <div className="overflow-y-auto">
          {error ? <div className="p-5">Couldn’t load your cart. <button className="underline" onClick={retry}>Try again</button></div> : !ready ? <p className="p-5" role="status">Loading your cart…</p> : !cart?.items.length ? <p className="p-5">Your cart is empty.</p> : <ul>{cart.items.map((item) => { const cached = details[item.offer_id]; const info = { name: item.product_name ?? cached?.name, image: item.product_image_url ?? cached?.image, seller: item.seller_name ?? cached?.seller }; return <li key={item.id} className="flex gap-3 border-b border-white/15 p-5"><ProductCover source={info?.image ?? null} className="w-16" /><div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><p className="text-sm font-semibold">{info?.seller ?? "Seller offer"}</p><button disabled={busy} aria-label={`Remove ${info?.name ?? `offer ${item.offer_id}`}`} onClick={() => void change(() => remove(item.id))}><Trash2 size={18}/></button></div><p className="mt-1 font-bold">{info?.name ?? `Offer #${item.offer_id}`}</p><p className="text-sm text-white/70">Digital product</p><div className="mt-2 flex items-center justify-between"><div className="flex items-center gap-3"><button disabled={busy || item.quantity <= 1} aria-label="Decrease quantity" onClick={() => void change(() => update(item.id, item.quantity - 1))}><Minus size={16}/></button><span>{item.quantity}</span><button disabled={busy || item.quantity >= 100} aria-label="Increase quantity" onClick={() => void change(() => update(item.id, item.quantity + 1))}><Plus size={16}/></button></div><strong>{formatMinorMoney(item.unit_price_minor * item.quantity, item.currency)}</strong></div></div></li>; })}</ul>}
          {message && <p role="alert" className="px-5 pt-3">{message}</p>}
          {ready && !!cart?.items.length && <div className="space-y-4 p-5"><div className="flex justify-between gap-3 text-xl font-bold"><span>Estimated total</span><div className="text-right">{[...totals].map(([currency, amount]) => <div key={currency}>{formatMinorMoney(amount, currency)}</div>)}</div></div><Dialog.Close asChild><Link href="/cart" className="block bg-[#ffdc00] p-3 text-center font-bold text-black hover:bg-yellow-300">View cart</Link></Dialog.Close>{totals.size === 1 && <Dialog.Close asChild><Link href="/checkout" className="block border border-white p-3 text-center font-bold hover:bg-white/10">Checkout now</Link></Dialog.Close>}</div>}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
