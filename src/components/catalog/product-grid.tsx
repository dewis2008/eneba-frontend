import { cn } from "@/lib/utils";
import type { PricedProduct } from "@/lib/api/catalog";
import { ProductCard } from "./product-card";

type ProductGridProps = {
  products: PricedProduct[];
  labelledBy: string;
  eagerCover?: boolean;
  currency?: string;
  layout?: "collection" | "results";
};

export function ProductGrid({ products, labelledBy, eagerCover, currency, layout = "collection" }: ProductGridProps) {
  return (
    <ul
      role="list"
      aria-labelledby={labelledBy}
      className={cn(
        "grid min-w-0 gap-4",
        layout === "collection"
          ? "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring min-[601px]:max-wide:auto-cols-[12.5rem] min-[601px]:max-wide:grid-flow-col min-[601px]:max-wide:overflow-x-auto min-[601px]:max-wide:pb-3 wide:grid-cols-[repeat(auto-fill,minmax(12.5rem,1fr))]"
          : "min-[601px]:grid-cols-3 min-[800px]:grid-cols-4 min-[875px]:grid-cols-3 min-[1024px]:grid-cols-4",
      )}
    >
      {products.map((product, index) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} eagerCover={eagerCover && index === 0} currency={currency} />
        </li>
      ))}
    </ul>
  );
}
