import type { PricedProduct } from "@/lib/api/catalog";
import { ProductCard } from "./product-card";

type ProductGridProps = {
  products: PricedProduct[];
  labelledBy: string;
  eagerCover?: boolean;
};

export function ProductGrid({ products, labelledBy, eagerCover }: ProductGridProps) {
  return (
    <ul
      role="list"
      aria-labelledby={labelledBy}
      className="grid min-w-0 gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring min-[601px]:max-wide:auto-cols-[12.5rem] min-[601px]:max-wide:grid-flow-col min-[601px]:max-wide:overflow-x-auto min-[601px]:max-wide:pb-3 wide:grid-cols-[repeat(auto-fill,minmax(12.5rem,1fr))]"
    >
      {products.map((product, index) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} eagerCover={eagerCover && index === 0} />
        </li>
      ))}
    </ul>
  );
}
