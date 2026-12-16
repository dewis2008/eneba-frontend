import type { Metadata } from "next";
import { connection } from "next/server";
import { CatalogFilters } from "@/components/catalog/catalog-filters";
import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { ProductGrid } from "@/components/catalog/product-grid";
import { PageContainer } from "@/components/layout/page-container";
import { Feedback } from "@/components/ui/feedback";
import { getCatalogFilterOptions, getProducts } from "@/lib/api/catalog";
import { catalogHref, parseCatalogQuery } from "@/lib/catalog-query";

export const metadata: Metadata = {
  title: "Game catalog",
  description: "Search and filter digital game keys from independent sellers.",
};

type CatalogPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  await connection();
  const { query, errors } = parseCatalogQuery(await searchParams);
  const [result, options] = await Promise.all([
    errors.length === 0 ? getProducts(query) : undefined,
    getCatalogFilterOptions(),
  ]);

  return (
    <PageContainer className="grid gap-6 py-8 sm:py-12">
      <h1 className="text-2xl font-bold tracking-tight sm:text-[1.6875rem] wide:text-3xl">Game catalog</h1>
      <div className="grid gap-5 min-[875px]:grid-cols-[220px_minmax(0,1fr)]">
        <CatalogFilters query={query} options={options} />
        <section aria-labelledby="catalog-results" className="grid min-w-0 content-start gap-4">
          <h2 id="catalog-results" className="text-lg font-semibold [overflow-wrap:anywhere]">
            {query.q ? `Results for “${query.q}”` : "All games"}
          </h2>
          {errors.length > 0 && (
            <Feedback title="Check the catalog filters" variant="error" announce>
              <ul className="list-disc space-y-1 pl-5">
                {errors.map((error) => <li key={error}>{error}</li>)}
              </ul>
            </Feedback>
          )}
          {result && (
            <>
              <p role="status" className="text-sm text-muted-foreground">
                {result.meta.total} {result.meta.total === 1 ? "game" : "games"} found
              </p>
              {result.data.length > 0 ? (
                <ProductGrid products={result.data} labelledBy="catalog-results" eagerCover layout="results" />
              ) : (
                <Feedback title={result.meta.total > 0 ? "No games on this page" : "No matching games"}>
                  {result.meta.total > 0
                    ? "Use the pagination to return to the results."
                    : "Try a different search or clear the filters."}
                </Feedback>
              )}
              <CatalogPagination meta={result.meta} pageHref={(page) => catalogHref({ ...query, page })} />
            </>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
