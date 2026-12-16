import type { Metadata } from "next";
import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { CartView } from "@/components/cart/cart-view";
import { PageContainer } from "@/components/layout/page-container";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <PageContainer className="grid gap-6 py-8 sm:py-12">
      <CheckoutSteps current="Cart" />
      <CartView />
    </PageContainer>
  );
}
