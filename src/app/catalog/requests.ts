import type { PaginatedResource } from "@/lib/api/contracts";
import { publicRequest } from "@/lib/api/public";

type CatalogProduct = {
  id: number;
  name: string;
  description: string | null;
  platform: string;
  region: string;
  edition: string;
};

export function listProducts(filters: URLSearchParams) {
  return publicRequest<PaginatedResource<CatalogProduct>>(`/api/products?${filters}`);
}
