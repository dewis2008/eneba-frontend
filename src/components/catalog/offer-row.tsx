import Link from "next/link";
import { Store } from "lucide-react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import type { PublicOffer } from "@/lib/api/catalog";
import { formatMinorMoney } from "@/lib/money";

type OfferRowProps = {
  offer: PublicOffer;
  sellerHref?: string;
  returnHref: string;
};

export function OfferRow({ offer, sellerHref, returnHref }: OfferRowProps) {
  const name = offer.seller.display_name;

  return (
    <li id={`offer-${offer.id}`} className="grid scroll-mt-4 min-w-0 items-center gap-2 rounded-xl border bg-card p-4 min-[601px]:grid-cols-[minmax(0,1fr)_auto_auto] min-[601px]:gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <Store aria-hidden="true" size={20} className="shrink-0 text-muted-foreground" />
        {sellerHref ? (
          <Link
            href={sellerHref}
            scroll={false}
            aria-label={`Filter offers from ${name}`}
            className="inline-flex min-h-11 items-center rounded-sm font-semibold [overflow-wrap:anywhere] hover:text-primary hover:underline"
          >
            {name}
          </Link>
        ) : (
          <span className="font-semibold [overflow-wrap:anywhere]">{name}</span>
        )}
      </div>
      <p className="text-[1.375rem] leading-tight font-bold tabular-nums min-[601px]:text-right">
        {formatMinorMoney(offer.price_minor, offer.currency)}
      </p>
      <AddToCartButton offerId={offer.id} sellerName={name} returnHref={returnHref} />
    </li>
  );
}
