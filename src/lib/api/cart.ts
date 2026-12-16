import "client-only";

import { requestInBrowser } from "./browser";
import type { ApiResource } from "./types";

export interface CartItem {
  id: number;
  offer_id: number;
  product_name?: string;
  product_image_url?: string | null;
  seller_name?: string;
  quantity: number;
  unit_price_minor: number;
  currency: string;
}

export interface Cart {
  id: number | null;
  items: CartItem[];
}

export async function getCart(signal?: AbortSignal): Promise<Cart> {
  const { data } = await requestInBrowser<ApiResource<Cart>>("/api/cart", { signal });
  return data;
}

export async function putCartOffer(offerId: number, quantity: number): Promise<Cart> {
  const { data } = await requestInBrowser<ApiResource<Cart>>("/api/cart/items", {
    method: "POST",
    body: { offer_id: offerId, quantity },
  });
  return data;
}

export async function updateCartItem(itemId: number, quantity: number): Promise<Cart> {
  const { data } = await requestInBrowser<ApiResource<Cart>>(`/api/cart/items/${itemId}`, {
    method: "PATCH",
    body: { quantity },
  });
  return data;
}

export function removeCartItem(itemId: number): Promise<void> {
  return requestInBrowser(`/api/cart/items/${itemId}`, { method: "DELETE", response: "empty" });
}

export function addCartOffer(offerId: number): Promise<Cart> { return putCartOffer(offerId, 1); }
