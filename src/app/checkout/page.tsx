import type { Metadata } from "next";
import { RequireBuyer } from "@/components/auth/require-buyer";
import { QuoteReview } from "@/components/checkout/quote-review";
import { PageContainer } from "@/components/layout/page-container";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <PageContainer className="grid gap-6 py-8 sm:py-12">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Review your order</h1>
      <RequireBuyer>
        <QuoteReview />
      </RequireBuyer>
    </PageContainer>
  );
}
