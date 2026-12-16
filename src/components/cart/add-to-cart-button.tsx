"use client";

import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Product, PublicOffer } from "@/lib/api/catalog";
import { useCart } from "./cart-provider";

export function AddToCartButton({ offer, product }: { offer: PublicOffer; product: Product }) {
  const { add, ready } = useCart();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function handleAdd() {
    setPending(true); setMessage("");
    try {
      await add({ id: -offer.id, offer_id: offer.id, quantity: 1, unit_price_minor: offer.price_minor, currency: offer.currency, details: { name: product.name, image: product.image_url, seller: offer.seller.display_name } });
      setMessage("Added to your cart.");
      window.dispatchEvent(new Event("marketplace:open-cart"));
    } catch { setMessage("Couldn’t add this offer. Please try again."); }
    finally { setPending(false); }
  }
  return <div className="grid justify-items-start gap-2 min-[601px]:justify-items-end">
    <Button type="button" pending={pending} disabled={!ready} onClick={handleAdd} aria-label={`Add to cart from ${offer.seller.display_name}`}><ShoppingCart aria-hidden="true" />{pending ? "Adding…" : "Add to cart"}</Button>
    {message && <p role="status" className="text-sm">{message}</p>}
  </div>;
}
