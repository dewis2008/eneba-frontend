import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { RetryPanel } from "@/components/ui/retry-panel";
import { listProducts } from "./requests";

export const metadata: Metadata = { title: "Browse games" };

export default async function Catalog({ searchParams }: PageProps<"/catalog">) {
  const { q, platform, page } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 255) : "";
  const selectedPlatform = typeof platform === "string" ? platform.trim().slice(0, 50) : "";
  const filters = new URLSearchParams({ per_page: "12" });
  if (query) filters.set("q", query);
  if (selectedPlatform) filters.set("platform", selectedPlatform);
  if (typeof page === "string" && /^[1-9]\d{0,8}$/.test(page)) filters.set("page", page);

  const results = await listProducts(filters).catch(() => null);
  const pageLink = (pageNumber: number) => {
    const next = new URLSearchParams(filters);
    next.set("page", String(pageNumber));
    return `/catalog?${next}`;
  };

  return (
    <section aria-labelledby="catalog-title" className="space-y-6">
      <div>
        <h1 id="catalog-title" className="page-title">{selectedPlatform ? `${selectedPlatform} games` : "Browse games"}</h1>
        {query && <p className="mt-2 wrap-anywhere text-muted-foreground">Search results for “{query}”</p>}
      </div>
      {!results ? (
        <RetryPanel message="We couldn’t load the catalog. Please try again." />
      ) : results.data.length === 0 ? (
        <EmptyState title="No games found" message="Try another title or browse the full catalog." action={<Button asChild variant="outline"><Link href="/catalog">Clear filters</Link></Button>} />
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.data.map((product) => (
              <li key={product.id} className="min-h-36 rounded-xl border bg-card p-4 shadow-card">
                <h2 className="text-card-title font-semibold">{product.name}</h2>
                <p className="mt-1 text-meta text-muted-foreground">{[product.platform, product.region, product.edition].join(" · ")}</p>
                {product.description && <p className="mt-3 line-clamp-2 text-body text-muted-foreground">{product.description}</p>}
              </li>
            ))}
          </ul>
          {(results.links.prev || results.links.next) && (
            <nav aria-label="Catalog pages" className="flex flex-wrap items-center gap-3">
              {results.links.prev && <Button asChild variant="outline"><Link href={pageLink(results.meta.current_page - 1)}>Previous</Link></Button>}
              <span className="text-meta text-muted-foreground">Page {results.meta.current_page} of {results.meta.last_page}</span>
              {results.links.next && <Button asChild variant="outline"><Link href={pageLink(results.meta.current_page + 1)}>Next</Link></Button>}
            </nav>
          )}
        </>
      )}
    </section>
  );
}
