import { parseCatalogQuery, type CatalogQuery } from "./catalog-query";

export type OfferQuery = Pick<CatalogQuery, "q" | "currency" | "min_price_minor" | "max_price_minor" | "page" | "per_page"> & {
  seller?: string;
};

type SearchParams = Record<string, string | string[] | undefined>;

export function parseOfferQuery(params: SearchParams): { query: OfferQuery; errors: string[] } {
  const { q, currency, min_price_minor, max_price_minor, page, per_page } = params;
  const { query, errors } = parseCatalogQuery({ q, currency, min_price_minor, max_price_minor, page, per_page });
  const result: OfferQuery = query;
  const seller = params.seller;

  if (Array.isArray(seller)) {
    errors.push("Use one value for the seller filter.");
  } else if (seller) {
    const slug = seller.trim();
    if (Array.from(slug).length > 180) errors.push("Seller must be at most 180 characters.");
    else if (slug) result.seller = slug;
  }

  return { query: result, errors };
}

export function productHref(slug: string, query: OfferQuery = {}): string {
  const path = `/products/${encodeURIComponent(slug)}`;
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }

  const search = params.toString();
  return search ? `${path}?${search}` : path;
}
