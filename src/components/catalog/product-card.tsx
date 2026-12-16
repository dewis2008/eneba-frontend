import type { PricedProduct } from "@/lib/api/catalog";
import { formatMinorMoney } from "@/lib/money";
import { ProductCover } from "./product-cover";

type ProductCardProps = {
  product: PricedProduct;
  eagerCover?: boolean;
};

export function ProductCard({ product, eagerCover }: ProductCardProps) {
  return (
    <article className="group/product flex h-full min-w-0 items-start overflow-hidden rounded-xl border border-border/70 bg-card p-2 min-[601px]:flex-col min-[601px]:p-0">
      <ProductCover
        source={product.image_url}
        eager={eagerCover}
        className="w-[70px] rounded-md min-[601px]:w-full min-[601px]:rounded-none"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2 px-3 py-1 min-[601px]:w-full min-[601px]:p-4">
        <p className="flex flex-wrap gap-x-2 gap-y-1 text-xs font-semibold text-muted-foreground">
          <span>{product.platform}</span>
          <span className="before:mr-2 before:content-['·']">{product.region}</span>
        </p>
        <h3 className="text-sm leading-5 font-semibold [overflow-wrap:anywhere]">{product.name}</h3>
        <div className="mt-auto pt-1">
          {product.price_minor === null ? (
            <p className="text-sm text-muted-foreground">No available offers in {product.currency}.</p>
          ) : (
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-xs text-muted-foreground">From</span>
              <span className="text-[1.375rem] leading-tight font-bold tabular-nums">
                {formatMinorMoney(product.price_minor, product.currency)}
              </span>
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
