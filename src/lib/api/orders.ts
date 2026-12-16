import "client-only";

import { requestInBrowser } from "./browser";
import type { BuyerOrder } from "./checkout";
import type { ApiPage, ApiResource } from "./types";

export function getBuyerOrders(page: number, perPage: number, signal?: AbortSignal): Promise<ApiPage<BuyerOrder>> {
  return requestInBrowser("/api/orders", { query: { page, per_page: perPage }, signal });
}

export interface RevealedOrderKey {
  key: string;
  revealed_at: string;
}

export async function revealOrderKey(
  orderId: number, itemId: number, keyId: number, signal?: AbortSignal,
): Promise<RevealedOrderKey> {
  const { data } = await requestInBrowser<ApiResource<RevealedOrderKey>>(
    `/api/orders/${orderId}/items/${itemId}/keys/${keyId}/reveal`,
    { method: "POST", signal },
  );
  return data;
}
