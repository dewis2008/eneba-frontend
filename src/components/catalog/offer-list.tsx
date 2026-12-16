import { Feedback } from "@/components/ui/feedback";
import type { PublicOffer } from "@/lib/api/catalog";
import type { ApiPage } from "@/lib/api/types";
import { productHref, type OfferQuery } from "@/lib/offer-query";
import { CatalogPagination } from "./catalog-pagination";
import { OfferFilters } from "./offer-filters";
import { OfferRow } from "./offer-row";

type OfferListProps = {
  slug: string;
  query: OfferQuery;
  currency: string;
  errors: string[];
  offers?: ApiPage<PublicOffer>;
  hasAvailableOffers: boolean;
};

export function OfferList({ slug, query, currency, errors, offers, hasAvailableOffers }: OfferListProps) {
  return (
    <section id="seller-offers" aria-labelledby="seller-offers-title" className="grid min-w-0 gap-4">
      <h2 id="seller-offers-title" className="text-2xl leading-tight font-bold tracking-tight">
        Seller offers
      </h2>
      <OfferFilters
        key={productHref(slug, query)}
        slug={slug}
        query={query}
        currency={currency}
        sellerName={query.seller ? offers?.data[0]?.seller.display_name : undefined}
      />
      {errors.length > 0 && (
        <Feedback title="Check the offer filters" variant="error" announce>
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
                  returnHref={`${productHref(slug, query)}#offer-${offer.id}`}
                  sellerHref={query.seller === offer.seller.slug ? undefined : productHref(slug, {
                    ...query, seller: offer.seller.slug, page: undefined,
                  })}
                />
              ))}
            </ul>
          ) : offers.meta.total > 0 ? (
            <Feedback title="No offers on this page">Use pagination to return to the results.</Feedback>
          ) : hasAvailableOffers ? (
            <Feedback title="No offers match these filters">Try another seller or price range.</Feedback>
          ) : (
            <Feedback title={`No available offers in ${currency}.`} />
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
