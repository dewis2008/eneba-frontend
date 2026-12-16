import "client-only";

import { requestInBrowser } from "./browser";
import type { ApiResource } from "./types";

export interface CheckoutQuote {
  currency: string;
  total_minor: number;
  expires_at: string;
  quote_token: string;
  items: {
    cart_item_id: number;
    offer_id: number;
    product_name?: string;
    quantity: number;
    unit_price_minor: number;
    available_stock: number;
  }[];
}

interface OrderSummary {
  id: number;
  status: "pending" | "expired" | "confirmed" | "fulfilled";
  currency: string;
  total_minor: number;
  expires_at: string;
  fulfilled_at: string | null;
}

export interface OrderKeyMetadata {
  id: number;
  revealed_at: string | null;
}

export interface OrderLine {
  id: number;
  offer_id: number;
  product_name: string;
  product_image_url?: string | null;
  platform: string;
  region: string;
  edition: string;
  quantity: number;
  unit_price_minor: number;
  keys?: OrderKeyMetadata[];
}

export interface BuyerOrder extends OrderSummary {
  seller_orders: {
    id: number;
    seller_id: number;
    seller_name: string;
    items: OrderLine[];
  }[];
}

export interface OrderRecord extends OrderSummary {
  user_id: number;
  confirmed_payment_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentReceipt {
  id: number;
  order_id: number;
  provider: "simulated" | "stripe";
  status: "pending" | "ready" | "paid" | "failed" | "expired" | "review";
  amount_minor: number;
  currency: string;
  paid_at: string | null;
  checkout_url: null;
}

export async function quoteCart(signal?: AbortSignal): Promise<CheckoutQuote> {
  const { data } = await requestInBrowser<ApiResource<CheckoutQuote>>("/api/checkout/quote", {
    method: "POST",
    signal,
  });
  return data;
}

export async function placeOrder(quoteToken: string, idempotencyKey: string): Promise<BuyerOrder> {
  const { data } = await requestInBrowser<ApiResource<BuyerOrder>>("/api/orders", {
    method: "POST",
    body: { quote_token: quoteToken },
    headers: { "Idempotency-Key": idempotencyKey },
  });
  return data;
}

export function getOrder(orderId: number, signal?: AbortSignal): Promise<OrderRecord> {
  return requestInBrowser(`/api/orders/${orderId}`, { signal });
}

export async function simulatePayment(orderId: number): Promise<PaymentReceipt> {
  const { data } = await requestInBrowser<ApiResource<PaymentReceipt>>(`/api/orders/${orderId}/payments`, {
    method: "POST",
  });
  return data;
}

export async function getPaymentReceipt(orderId: number, paymentId: number, signal?: AbortSignal): Promise<PaymentReceipt> {
  const { data } = await requestInBrowser<ApiResource<PaymentReceipt>>(
    `/api/orders/${orderId}/payments/${paymentId}`,
    { signal },
  );
  return data;
}
