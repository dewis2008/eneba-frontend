import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { HomepageBlock } from "@/lib/api/catalog";
import { cn } from "@/lib/utils";
import { ProductGrid } from "./product-grid";

export function HomepageSection({ block, lead, alternate }: { block: HomepageBlock; lead: boolean; alternate: boolean }) {
  const headingId = `collection-${block.id}`;
  const underTen = block.slug === "under-ten";

  return (
    <section aria-labelledby={headingId} className={cn(
      "relative isolate grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 pb-9 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 sm:gap-6 sm:pb-12",
      alternate ? "before:bg-navigation" : "before:bg-background",
      "pt-9 sm:pt-12",
    )}>
      <div className="min-w-0">
        <h2 id={headingId} className="text-2xl leading-tight font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-3xl">
          {block.slug === "featured" ? "Recommended for you" : block.title}
        </h2>
        {!lead && block.description && (
          <p className="mt-1 max-w-prose leading-6 text-muted-foreground [overflow-wrap:anywhere]">
            {block.description}
          </p>
        )}
      </div>
      <ProductGrid products={block.products} labelledBy={headingId} eagerCover={lead} horizontal />
      {(["featured", "indie-favorites", "under-ten"].includes(block.slug)) && (
        <div className="flex justify-center pt-2 sm:pt-4">
          <Button asChild variant="outline" className="h-12 w-48 rounded-none border-white bg-transparent text-base font-semibold hover:bg-white/10">
            <Link href={underTen ? "/catalog?currency=EUR&max_price_minor=999" : `/collections/${encodeURIComponent(block.slug)}`}>Show all</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
