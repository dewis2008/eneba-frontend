import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { OrderRecord, PaymentReceipt } from "@/lib/api/checkout";
import { formatMinorMoney } from "@/lib/money";
import { CheckoutSteps } from "./checkout-steps";
import { CheckoutTime } from "./checkout-deadline";

export function OrderConfirmation({
  order, receipt, onRefreshReceipt, refreshing,
}: { order: OrderRecord; receipt?: PaymentReceipt; onRefreshReceipt?: () => void; refreshing: boolean }) {
  const paid = receipt?.status === "paid" ? receipt : undefined;

  return (
    <div className="grid gap-5">
      <CheckoutSteps current="Confirmation" />
      <section aria-labelledby="order-confirmed" className="grid max-w-xl justify-items-start gap-4 rounded-xl border bg-card p-5 sm:p-8">
        <CircleCheck aria-hidden="true" size={30} className="text-primary" />
        <div className="grid gap-1">
          <h2 id="order-confirmed" className="text-xl font-bold">Order confirmed</h2>
          <p role="status" className="text-muted-foreground">
            {paid?.provider === "simulated" ? "Simulated payment complete. Your digital keys are ready." : "Payment complete. Your digital keys are ready."}
          </p>
        </div>
        <dl className="grid w-full gap-2">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-muted-foreground">Order</dt><dd className="font-semibold">#{order.id}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-muted-foreground">Amount paid</dt>
            <dd className="font-bold tabular-nums">{formatMinorMoney(paid?.amount_minor ?? order.total_minor, paid?.currency ?? order.currency)}</dd>
          </div>
          {paid && (
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted-foreground">Payment receipt</dt><dd>#{paid.id}</dd>
            </div>
          )}
          {paid?.paid_at && (
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted-foreground">Paid</dt><dd><CheckoutTime value={paid.paid_at} /></dd>
            </div>
          )}
        </dl>
        <div className="flex flex-wrap gap-2">
          <Button asChild><Link href="/orders">View orders</Link></Button>
          <Button asChild variant="outline"><Link href="/catalog">Browse catalog</Link></Button>
          {onRefreshReceipt && (
            <Button type="button" variant="outline" pending={refreshing} onClick={onRefreshReceipt}>
              Refresh receipt
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
