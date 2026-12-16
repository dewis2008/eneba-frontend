import Link from "next/link";
import { CircleCheck, PackageCheck } from "lucide-react";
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
    <div className="grid min-w-0 gap-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Order confirmation</h1>
      <CheckoutSteps current="Confirmation" />
      <div className="grid min-w-0 items-start gap-5 wide:grid-cols-[minmax(0,1.8fr)_minmax(19rem,1fr)]">
        <section aria-labelledby="order-confirmed" className="bg-[#301078] p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center bg-[#23c49f]/15 text-[#57e0bd]"><CircleCheck aria-hidden="true" size={27} /></span>
            <div><p className="text-sm font-semibold text-[#c5b2eb]">Order #{order.id}</p><h2 id="order-confirmed" className="mt-1 text-2xl font-bold">Order confirmed</h2></div>
          </div>
          <p role="status" className="mt-6 leading-7 text-[#e2d8f6]">
            {paid?.provider === "simulated" ? "Simulated payment complete. Your digital keys are ready." : "Payment complete. Your digital keys are ready."}
          </p>
          <div className="mt-6 flex items-start gap-3 bg-[#281068] p-5">
            <PackageCheck aria-hidden="true" className="shrink-0 text-[#80e6e2]" />
            <div><h3 className="font-bold">Your digital products are ready</h3><p className="mt-2 text-sm leading-6 text-[#d5c6f3]">View your order to access your digital keys.</p></div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild className="h-12 rounded-none bg-[#ffdc00] px-6 font-bold text-black hover:bg-[#ffe647]"><Link href="/orders">View orders</Link></Button>
            <Button asChild variant="outline" className="h-12 rounded-none"><Link href="/catalog">Browse catalog</Link></Button>
            {onRefreshReceipt && <Button type="button" variant="outline" pending={refreshing} onClick={onRefreshReceipt}>Refresh receipt</Button>}
          </div>
        </section>
        <section aria-labelledby="confirmation-summary" className="bg-[#301078]">
          <div className="grid gap-5 p-5 sm:p-6">
            <h2 id="confirmation-summary" className="text-2xl font-bold">Order summary</h2>
            <dl className="grid gap-3 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-[#d5c6f3]">Order</dt><dd className="font-semibold">#{order.id}</dd></div>
              {paid && <div className="flex justify-between gap-3"><dt className="text-[#d5c6f3]">Payment receipt</dt><dd>#{paid.id}</dd></div>}
              {paid?.paid_at && <div className="flex flex-wrap justify-between gap-3"><dt className="text-[#d5c6f3]">Paid</dt><dd><CheckoutTime value={paid.paid_at} /></dd></div>}
            </dl>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-white/10 p-5 sm:p-6"><span className="font-bold">Amount paid</span><span className="text-3xl font-bold tabular-nums">{formatMinorMoney(paid?.amount_minor ?? order.total_minor, paid?.currency ?? order.currency)}</span></div>
        </section>
      </div>
    </div>
  );
}
