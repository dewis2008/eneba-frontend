import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { HomepageBlock } from "@/lib/api/catalog";
import { cn } from "@/lib/utils";
import { ProductGrid } from "./product-grid";

export function HomepageSection({ block, lead }: { block: HomepageBlock; lead: boolean }) {
  const headingId = `collection-${block.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "grid min-w-0 items-start gap-5",
        lead && "rounded-2xl border border-border/65 bg-linear-to-br from-card to-secondary p-4 sm:p-6 wide:grid-cols-[minmax(12rem,1fr)_minmax(0,3fr)] wide:gap-8 wide:p-8",
      )}
    >
      <div className={cn("min-w-0", lead && "wide:py-4")}>
        <h2
          id={headingId}
          className="text-2xl leading-tight font-bold tracking-tight [overflow-wrap:anywhere] sm:text-[1.6875rem] wide:text-3xl"
        >
          {block.title}
        </h2>
        {block.description && (
          <p className="mt-2 max-w-prose leading-6 text-muted-foreground">
            {block.description}
          </p>
        )}
        {lead && (
          <Button asChild className="mt-4">
            <Link href="/catalog">Browse catalog</Link>
          </Button>
        )}
      </div>
      <ProductGrid products={block.products} labelledBy={headingId} eagerCover={lead} />
    </section>
  );
}
