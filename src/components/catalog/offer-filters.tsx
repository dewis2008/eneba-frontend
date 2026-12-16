"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { catalogPriceBounds, catalogPriceInput, catalogTextLimits } from "@/lib/catalog-query";
import { productHref, type OfferQuery } from "@/lib/offer-query";

type OfferFiltersProps = {
  slug: string;
  query: OfferQuery;
  currency: string;
  sellerName?: string;
};

export function OfferFilters({ slug, query, currency, sellerName }: OfferFiltersProps) {
  const router = useRouter();
  const id = useId();
  const [errors, setErrors] = useState<{ min?: string; max?: string }>({});
  const reset = productHref(slug, { currency: query.currency, per_page: query.per_page });

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (field: string) => String(form.get(field) ?? "").trim();
    const { min, max, errors: nextErrors } = catalogPriceBounds(
      read("minimum"), read("maximum"), currency,
    );

    setErrors(nextErrors);
    const invalidField = nextErrors.min ? "minimum" : nextErrors.max ? "maximum" : undefined;
    if (invalidField) {
      (event.currentTarget.elements.namedItem(invalidField) as HTMLInputElement | null)?.focus();
      return;
    }

    router.push(productHref(slug, {
      q: read("q"),
      seller: query.seller,
      currency: query.currency,
      min_price_minor: min,
      max_price_minor: max,
      per_page: query.per_page,
    }), { scroll: false });
  }

  return (
    <form action={reset} onSubmit={apply} className="grid min-w-0 gap-4 rounded-xl border bg-card p-4">
      {query.seller && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-sm break-all">Seller: <strong>{sellerName ?? query.seller}</strong></p>
          <Button asChild size="sm" variant="link" className="px-0">
            <Link href={productHref(slug, { ...query, seller: undefined, page: undefined })} scroll={false}>
              Remove seller filter
            </Link>
          </Button>
        </div>
      )}
      <div className="grid min-w-0 gap-4 min-[601px]:grid-cols-3">
        <Field id={`${id}-seller`} label="Search sellers" name="q" type="search" defaultValue={query.q} maxLength={catalogTextLimits.q} />
        <Field
          id={`${id}-min`} label={`Minimum price (${currency})`} name="minimum"
          inputMode="decimal" defaultValue={catalogPriceInput(query.min_price_minor, currency)} error={errors.min}
        />
        <Field
          id={`${id}-max`} label={`Maximum price (${currency})`} name="maximum"
          inputMode="decimal" defaultValue={catalogPriceInput(query.max_price_minor, currency)} error={errors.max}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Apply filters</Button>
        <Button asChild variant="ghost">
          <Link href={reset} scroll={false}>Clear filters</Link>
        </Button>
      </div>
    </form>
  );
}
