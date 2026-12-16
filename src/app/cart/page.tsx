import type { Metadata } from "next";
import { RequireBuyer } from "@/components/auth/require-buyer";
import { CartView } from "@/components/cart/cart-view";
import { PageContainer } from "@/components/layout/page-container";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <PageContainer className="grid gap-6 py-8 sm:py-12">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Cart</h1>
      <RequireBuyer>
        <CartView />
      </RequireBuyer>
    </PageContainer>
  );
}
