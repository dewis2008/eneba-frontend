"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import type { BuyerOrder } from "@/lib/api/checkout";
import { getBuyerOrders } from "@/lib/api/orders";
import { ApiError, type ApiPage } from "@/lib/api/types";
import { OrderCard } from "./order-card";

type History = { kind: "loading" } | { kind: "loaded"; result: ApiPage<BuyerOrder> } | { kind: "error" };
const defaultPageSize = 20;

export function OrderHistory({ page, perPage = defaultPageSize }: { page: number; perPage?: number }) {
  const [history, setHistory] = useState<History>({ kind: "loading" });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void getBuyerOrders(page, perPage, controller.signal).then(
      (result) => { if (!controller.signal.aborted) setHistory({ kind: "loaded", result }); },
      (error: unknown) => {
        if (!controller.signal.aborted && !(error instanceof ApiError && error.status === 401)) {
          setHistory({ kind: "error" });
        }
      },
    );
    return () => controller.abort();
  }, [page, perPage, retry]);

  if (history.kind === "loading") return <p role="status" className="text-muted-foreground">Loading your orders…</p>;

  if (history.kind === "error") {
    return (
      <div className="grid justify-items-start gap-4">
        <Feedback title="Your orders couldn’t be loaded" variant="error" announce />
        <Button type="button" onClick={() => { setHistory({ kind: "loading" }); setRetry((current) => current + 1); }}>
          Try again
        </Button>
      </div>
    );
  }

  const { result } = history;
  if (result.meta.total === 0) {
    return (
      <div className="grid justify-items-start gap-4 bg-[#301078] p-5 sm:p-8">
        <h2 className="text-xl font-bold">No orders yet</h2>
        <p className="text-sm text-[#d5c6f3]">Your purchases and digital keys will appear here.</p>
        <Button asChild><Link href="/catalog">Browse catalog</Link></Button>
      </div>
    );
  }

  function orderPageHref(nextPage: number) {
    const params = new URLSearchParams();
    if (nextPage !== 1) params.set("page", String(nextPage));
    if (perPage !== defaultPageSize) params.set("per_page", String(perPage));
    const query = params.toString();
    return query ? `/orders?${query}` : "/orders";
  }

  return (
    <div className="grid min-w-0 gap-4">
      <p role="status" className="text-sm text-[#d5c6f3]">{result.meta.total} {result.meta.total === 1 ? "order" : "orders"}</p>
      {result.data.length > 0 ? (
        <div className="grid gap-4">{result.data.map((order) => <OrderCard key={order.id} order={order} />)}</div>
      ) : (
        <Feedback title="No orders on this page">Use pagination to return to your orders.</Feedback>
      )}
      <CatalogPagination meta={result.meta} pageHref={orderPageHref} label="Order history pagination" />
    </div>
  );
}
