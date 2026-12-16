import type { Product, PublicOffer } from "@/lib/api/catalog";
import { formatMinorMoney } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { ProductCover } from "./product-cover";

export function ProductSummary({
  product, lowestOffer, currency,
}: { product: Product; lowestOffer?: PublicOffer; currency: string }) {
  const details = [
    { label: "Platform", value: product.platform },
    { label: "Region", value: product.region },
    { label: "Edition", value: product.edition },
  ];

  return (
    <section aria-labelledby="product-name" className="grid items-start gap-4 wide:grid-cols-[minmax(0,1fr)_minmax(17rem,21.875rem)] wide:gap-6">
      <div className="grid min-w-0 grid-cols-[72px_minmax(0,1fr)] items-start gap-4 wide:grid-cols-[14rem_minmax(0,1fr)] wide:grid-rows-[auto_1fr] wide:gap-x-6">
        <ProductCover
          source={product.image_url}
          alt={`${product.name} cover`}
          eager
          className="rounded-xl border wide:row-span-2"
        />
        <div className="min-w-0 wide:py-2">
          <h1 id="product-name" className="text-2xl leading-tight font-bold tracking-tight [overflow-wrap:anywhere] sm:text-[1.6875rem] wide:text-3xl">
            {product.name}
          </h1>
          <dl className="mt-4 flex flex-wrap gap-2">
            {details.map(({ label, value }) => (
              <div key={label} className="min-w-0 rounded-lg border border-border/70 bg-card px-3 py-2 [overflow-wrap:anywhere]">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="text-sm font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {product.description && (
          <p className="col-span-2 whitespace-pre-wrap [overflow-wrap:anywhere] leading-6 text-muted-foreground wide:col-span-1 wide:col-start-2">
            {product.description}
          </p>
        )}
      </div>
      <div className="grid gap-3 rounded-xl border bg-linear-to-br from-card to-secondary p-5">
        {lowestOffer ? (
          <>
            <p className="grid gap-1">
              <span className="text-sm font-semibold text-muted-foreground">From</span>
              <span className="text-3xl font-bold tabular-nums">{formatMinorMoney(lowestOffer.price_minor, lowestOffer.currency)}</span>
            </p>
            <Button asChild>
              <a href="#seller-offers">View seller offers</a>
            </Button>
          </>
        ) : (
          <p className="font-semibold">No available offers in {currency}.</p>
        )}
      </div>
    </section>
  );
}
