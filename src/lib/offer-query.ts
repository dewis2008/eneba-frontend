import { parseCatalogQuery, type CatalogQuery } from "./catalog-query";

export type OfferQuery = Pick<CatalogQuery, "page" | "per_page">;

type SearchParams = Record<string, string | string[] | undefined>;

export function parseOfferQuery(params: SearchParams): { query: OfferQuery; errors: string[] } {
  const { page, per_page } = params;
  return parseCatalogQuery({ page, per_page });
}

export function productHref(slug: string, query: OfferQuery = {}): string {
  const path = `/products/${encodeURIComponent(slug)}`;
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) params.set(key, String(value));
  }

  const search = params.toString();
  return search ? `${path}?${search}` : path;
}
