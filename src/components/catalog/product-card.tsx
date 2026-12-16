import Link from "next/link";
import type { PricedProduct } from "@/lib/api/catalog";
import { formatMinorMoney } from "@/lib/money";
import { productHref } from "@/lib/offer-query";
import { ProductCover } from "./product-cover";

type ProductCardProps = {
  product: PricedProduct;
  eagerCover?: boolean;
};

export function ProductCard({ product, eagerCover }: ProductCardProps) {
  return (
    <article className="group/product relative flex h-full min-w-0 items-start overflow-hidden rounded-md border border-border/80 bg-card p-2 hover:border-highlight focus-within:ring-2 focus-within:ring-ring min-[601px]:flex-col min-[601px]:p-0">
      <ProductCover
        source={product.image_url}
        eager={eagerCover}
        className="w-[70px] rounded-sm min-[601px]:w-full min-[601px]:rounded-none min-[601px]:border-b min-[601px]:border-border/65"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-3 py-1 min-[601px]:w-full min-[601px]:p-3.5">
        <p className="flex flex-wrap gap-x-2 gap-y-1 text-xs font-semibold text-muted-foreground">
          <span>{product.platform}</span>
          <span className="before:mr-2 before:content-['·']">{product.region}</span>
        </p>
        <h3 className="text-base leading-5 font-semibold [overflow-wrap:anywhere]">
          <Link
            href={productHref(product.slug)}
            className="underline-offset-4 after:absolute after:inset-0 after:z-10 hover:underline"
          >
            {product.name}
          </Link>
        </h3>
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
