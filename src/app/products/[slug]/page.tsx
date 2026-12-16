import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { OfferList } from "@/components/catalog/offer-list";
import { ProductLoading } from "@/components/catalog/product-loading";
import { ProductSummary } from "@/components/catalog/product-summary";
import { PageContainer } from "@/components/layout/page-container";
import { getProduct, getProductOffers, type Product } from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/types";
import { catalogHref } from "@/lib/catalog-query";
import { parseOfferQuery, type OfferQuery } from "@/lib/offer-query";

async function productDataOrNotFound<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

async function ProductOffers({ product, query, errors }: { product: Product; query: OfferQuery; errors: string[] }) {
  const { slug } = product;
  const [offers, summary] = await productDataOrNotFound(Promise.all([
    errors.length === 0 ? getProductOffers(slug, query) : undefined,
    errors.length > 0 || (query.page ?? 1) !== 1 ? getProductOffers(slug, { per_page: 1 }) : undefined,
  ]));
  const firstOffer = (summary ?? offers)?.data[0];

  return (
    <>
      <ProductSummary product={product} offer={firstOffer} />
      <OfferList product={product} slug={slug} query={query} errors={errors} offers={offers} />
    </>
  );
}

export default async function ProductPage({ params, searchParams }: PageProps<"/products/[slug]">) {
  await connection();
  const [{ slug }, parsedSearch] = await Promise.all([params, searchParams]);
  if (!/^[a-z0-9_-]+$/.test(slug)) notFound();
  const product = await productDataOrNotFound(getProduct(slug));
  const { query, errors } = parseOfferQuery(parsedSearch);

  return (
    <PageContainer className="grid max-w-[100rem] gap-6 py-6 sm:gap-8 sm:py-10">
      <nav aria-label="Breadcrumb" className="min-w-0 text-sm text-[#c2b0ed]">
        <Link href={catalogHref({})} className="inline-flex min-h-11 items-center rounded-sm underline-offset-4 hover:text-white hover:underline">
          Game catalog
        </Link>
        <span aria-hidden="true" className="mx-3">›</span>
        <span aria-current="page" className="[overflow-wrap:anywhere]">{product.name}</span>
      </nav>
      <Suspense fallback={<ProductLoading name={product.name} />}>
        <ProductOffers product={product} query={query} errors={errors} />
      </Suspense>
    </PageContainer>
  );
}
