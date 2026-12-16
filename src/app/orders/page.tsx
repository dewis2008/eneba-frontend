import type { Metadata } from "next";
import Link from "next/link";
import { RequireBuyer } from "@/components/auth/require-buyer";
import { PageContainer } from "@/components/layout/page-container";
import { OrderHistory } from "@/components/orders/order-history";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { parseCatalogQuery } from "@/lib/catalog-query";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: PageProps<"/orders">) {
  const { page, per_page } = await searchParams;
  const { query, errors } = parseCatalogQuery({ page, per_page });

  return (
    <PageContainer className="grid gap-6 py-8 sm:py-12">
      <div className="grid gap-2"><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Your orders</h1><p className="text-sm text-[#d5c6f3]">View your purchases and access your digital keys.</p></div>
      <RequireBuyer>
        {errors.length ? (
          <div className="grid justify-items-start gap-4">
            <Feedback title="Check order pagination" variant="error" announce>
              <ul className="list-disc space-y-1 pl-5">
                {errors.map((error) => <li key={error}>{error}</li>)}
              </ul>
            </Feedback>
            <Button asChild><Link href="/orders">Back to orders</Link></Button>
          </div>
        ) : (
          <OrderHistory key={`${query.page ?? 1}:${query.per_page ?? 20}`} page={query.page ?? 1} perPage={query.per_page} />
        )}
      </RequireBuyer>
    </PageContainer>
  );
}
