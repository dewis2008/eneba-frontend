import type { CatalogQuery } from "../catalog-query";
import type { OfferQuery } from "../offer-query";
import { getPublic } from "./public";
import type { ApiPage, ApiResource } from "./types";

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  platform: string;
  region: string;
  edition: string;
  image_url: string | null;
  is_active: boolean;
}

export interface PricedProduct extends Product {
  price_minor: number | null;
  currency: string;
}

export interface HomepageBlock {
  id: number;
  slug: string;
  title: string;
  description: string;
  position: number;
  products: PricedProduct[];
}

export async function getHomepage(): Promise<HomepageBlock[]> {
  const { data } = await getPublic<ApiResource<HomepageBlock[]>>("/api/homepage");
  return data;
}

export function getProducts(query: CatalogQuery, signal?: AbortSignal): Promise<ApiPage<PricedProduct>> {
  const { platform, region, edition, ...rest } = query;
  const filters = { ...rest, platforms: platform, regions: region, editions: edition };
  return getPublic("/api/products", { query: filters, signal });
}

export type CatalogFilterOptions = Record<"platform" | "region" | "edition", string[]>;

export async function getCatalogFilterOptions(): Promise<CatalogFilterOptions> {
  const { data } = await getPublic<ApiResource<CatalogFilterOptions>>("/api/product-filter-options");
  return data;
}

export interface PublicOffer {
  id: number;
  price_minor: number;
  currency: string;
  seller: {
    id: number;
    display_name: string;
    slug: string;
  };
}

export async function getProduct(slug: string): Promise<Product> {
  const { data } = await getPublic<ApiResource<Product>>(`/api/products/${encodeURIComponent(slug)}`);
  return data;
}

export function getProductOffers(slug: string, query: OfferQuery): Promise<ApiPage<PublicOffer>> {
  return getPublic(`/api/products/${encodeURIComponent(slug)}/offers`, { query });
}
