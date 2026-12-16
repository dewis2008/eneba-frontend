import type { CatalogQuery } from "../catalog-query";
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
  return getPublic("/api/products", { query, signal });
}
