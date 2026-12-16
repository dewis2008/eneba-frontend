import { Feedback } from "@/components/ui/feedback";
import type { Product, PublicOffer } from "@/lib/api/catalog";
import type { ApiPage } from "@/lib/api/types";
import { productHref, type OfferQuery } from "@/lib/offer-query";
import { CatalogPagination } from "./catalog-pagination";
import { OfferRow } from "./offer-row";

type OfferListProps = {
  slug: string;
  product: Product;
  query: OfferQuery;
  errors: string[];
  offers?: ApiPage<PublicOffer>;
};

export function OfferList({ slug, product, query, errors, offers }: OfferListProps) {
  return (
    <section id="seller-offers" aria-labelledby="seller-offers-title" className="grid min-w-0 gap-4 lg:max-w-[calc(100%-22rem)] xl:max-w-[calc(100%-24rem)]">
      <h2 id="seller-offers-title" className="text-2xl leading-tight font-bold tracking-tight">
        Seller offers
      </h2>
      {errors.length > 0 && (
        <Feedback title="Check pagination" variant="error" announce>
          <ul className="list-disc space-y-1 pl-5">
            {errors.map((error) => <li key={error}>{error}</li>)}
          </ul>
        </Feedback>
      )}
      {offers && (
        <>
          <p role="status" className="text-sm text-muted-foreground">
            {offers.meta.total} {offers.meta.total === 1 ? "offer" : "offers"} found
          </p>
          {offers.data.length > 0 ? (
            <ul role="list" aria-labelledby="seller-offers-title" className="grid min-w-0 gap-3">
              {offers.data.map((offer) => (
                <OfferRow
                  key={offer.id}
                  offer={offer}
                  product={product}
                  returnHref={`${productHref(slug, query)}#offer-${offer.id}`}
                />
              ))}
            </ul>
          ) : offers.meta.total > 0 ? (
            <Feedback title="No offers on this page">Use pagination to return to the results.</Feedback>
          ) : (
            <Feedback title="No available offers." />
          )}
          <CatalogPagination
            meta={offers.meta}
            pageHref={(page) => productHref(slug, { ...query, page })}
            label="Offer pagination"
          />
        </>
      )}
    </section>
  );
}
