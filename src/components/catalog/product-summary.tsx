import { Globe2, KeyRound, Layers3, Monitor } from "lucide-react";
import type { Product, PublicOffer } from "@/lib/api/catalog";
import { formatMinorMoney } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { ProductCover } from "./product-cover";

export function ProductSummary({
  product, offer,
}: { product: Product; offer?: PublicOffer }) {
  const details = [
    { label: "Region", value: product.region, icon: Globe2 },
    { label: "Platform", value: product.platform, icon: Monitor },
    { label: "Edition", value: product.edition, icon: Layers3 },
    { label: "Product type", value: "Digital key", icon: KeyRound },
  ];

  return (
    <section aria-labelledby="product-name" className="grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="grid min-w-0 grid-cols-[7rem_minmax(0,1fr)] items-start gap-5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-7 xl:grid-cols-[14rem_minmax(0,1fr)]">
        <ProductCover source={product.image_url} alt={`${product.name} cover`} eager className="sm:row-span-2" />
        <div className="min-w-0">
          <h1 id="product-name" className="text-2xl leading-tight font-bold tracking-tight [overflow-wrap:anywhere] sm:text-3xl xl:text-4xl">
            {product.name}
          </h1>
          <dl className="mt-6 grid gap-x-6 gap-y-5 sm:mt-10 sm:grid-cols-2 sm:gap-y-8">
            {details.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex min-w-0 items-start gap-3">
                <Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-[#42e1bd] sm:size-8" strokeWidth={1.7} />
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <dt className="text-sm text-[#c2b0ed]">{label}</dt>
                  <dd className="mt-1 text-base font-bold sm:text-lg">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
        {product.description && (
          <div className="col-span-2 border-t border-[#2e117b] pt-5 sm:col-span-1 sm:col-start-2">
            <h2 className="mb-2 text-sm font-semibold text-[#c2b0ed]">About this product</h2>
            <p className="whitespace-pre-wrap leading-6 [overflow-wrap:anywhere]">{product.description}</p>
          </div>
        )}
      </div>
      <aside aria-label="Offer summary" className="grid gap-5 bg-[#5020c4] p-6 shadow-lg">
        {offer ? (
          <>
            <p className="text-xs font-bold tracking-wide text-[#ffd21c] uppercase">Available offer</p>
            <p className="grid gap-1">
              <span className="text-sm text-[#d3c3f5]">Price</span>
              <span className="text-4xl font-bold tabular-nums">{formatMinorMoney(offer.price_minor, offer.currency)}</span>
            </p>
            <Button asChild size="lg" className="w-full rounded-none bg-[#ffd21c] text-black hover:bg-[#ffe156]">
              <a href="#seller-offers">View seller offers</a>
            </Button>
          </>
        ) : (
          <p className="font-semibold">No available offers.</p>
        )}
      </aside>
    </section>
  );
}
