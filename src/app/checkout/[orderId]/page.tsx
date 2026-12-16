import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RequireBuyer } from "@/components/auth/require-buyer";
import { PaymentPanel } from "@/components/checkout/payment-panel";
import { PageContainer } from "@/components/layout/page-container";

export const metadata: Metadata = { title: "Order checkout" };

export default async function PaymentPage({ params }: PageProps<"/checkout/[orderId]">) {
  const { orderId } = await params;
  const id = Number(orderId);
  if (!/^[1-9]\d*$/.test(orderId) || !Number.isSafeInteger(id)) notFound();

  return (
    <PageContainer className="grid gap-6 py-8 sm:py-12">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Order checkout</h1>
      <RequireBuyer>
        <PaymentPanel orderId={id} />
      </RequireBuyer>
    </PageContainer>
  );
}
