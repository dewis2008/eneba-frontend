import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { HomepageBlock } from "@/lib/api/catalog";
import { cn } from "@/lib/utils";
import { ProductGrid } from "./product-grid";

export function HomepageSection({ block, lead, alternate }: { block: HomepageBlock; lead: boolean; alternate: boolean }) {
  const headingId = `collection-${block.id}`;

  return (
    <section aria-labelledby={headingId} className={cn(
      "relative isolate grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 pb-9 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 sm:gap-6 sm:pb-12",
      alternate ? "before:bg-navigation" : "before:bg-background",
      !lead && "pt-9 sm:pt-12",
    )}>
      <div className={cn(
        "min-w-0",
        lead && "relative left-1/2 isolate grid w-screen -translate-x-1/2 items-center overflow-hidden bg-[#1d194c] sm:min-h-70 lg:min-h-84",
      )}>
        {lead && (
          <div className="relative min-h-40 sm:absolute sm:inset-0">
            <Image
              src="/marketplace-hero.webp"
              alt=""
              fill
              sizes="100vw"
              loading="eager"
              fetchPriority="high"
              className="object-cover object-right sm:object-center"
            />
            <div className="absolute inset-0 bg-linear-to-t from-[#1d194c] via-transparent to-transparent sm:bg-linear-to-r sm:from-[#19153f] sm:via-[#19153f]/55 sm:to-transparent" />
          </div>
        )}
        <div className={cn("relative min-w-0", lead && "w-full px-page-gutter pt-1 pb-6 sm:mx-auto sm:max-w-[calc(var(--container-page)+2*var(--spacing-page-gutter))] sm:py-9 lg:py-12")}>
          <h2
            id={headingId}
            className={cn(
              "leading-tight font-semibold tracking-tight [overflow-wrap:anywhere]",
              lead ? "text-3xl sm:max-w-[56%] sm:text-4xl lg:text-5xl" : "text-2xl sm:text-3xl",
            )}
          >
            {block.title}
          </h2>
          {block.description && (
            <p className={cn("mt-1 max-w-prose leading-6 text-muted-foreground [overflow-wrap:anywhere]", lead && "sm:mt-2 sm:max-w-[56%] sm:text-lg")}>
              {block.description}
            </p>
          )}
          {lead && (
            <Button asChild className="mt-4 sm:mt-6">
              <Link href="/catalog">Browse catalog</Link>
            </Button>
          )}
        </div>
      </div>
      <ProductGrid products={block.products} labelledBy={headingId} eagerCover={lead} />
    </section>
  );
}
