"use client";

import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import {
  catalogHref, catalogPriceFromInput, catalogPriceInput, catalogSorts, catalogTextLimits,
  isCatalogSort, type CatalogQuery,
} from "@/lib/catalog-query";
import { currencyFractionDigits } from "@/lib/money";

function FilterForm({ query, onApply }: { query: CatalogQuery; onApply?: () => void }) {
  const router = useRouter();
  const id = useId();
  const [errors, setErrors] = useState<{ min?: string; max?: string }>({});
  const currency = query.currency ?? "EUR";
  const resetHref = catalogHref({ q: query.q, currency: query.currency, per_page: query.per_page });

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (field: string) => String(form.get(field) ?? "").trim();
    const minimum = read("min_price_minor");
    const maximum = read("max_price_minor");
    const min = catalogPriceFromInput(minimum, currency);
    const max = catalogPriceFromInput(maximum, currency);
    const nextErrors: typeof errors = {};
    const digits = currencyFractionDigits(currency);
    const invalidPrice = digits === 0
      ? "Enter a nonnegative whole amount."
      : `Enter a nonnegative amount with up to ${digits} decimal places.`;

    if (minimum && min === undefined) nextErrors.min = invalidPrice;
    if (maximum && max === undefined) nextErrors.max = invalidPrice;
    if (min !== undefined && max !== undefined && max < min) {
      nextErrors.max = "Enter a maximum at least as large as the minimum.";
    }
    setErrors(nextErrors);
    const invalidField = nextErrors.min ? "min_price_minor" : nextErrors.max ? "max_price_minor" : undefined;
    if (invalidField) {
      (event.currentTarget.elements.namedItem(invalidField) as HTMLInputElement | null)?.focus();
      return;
    }

    const sort = read("sort");
    onApply?.();
    router.push(catalogHref({
      q: query.q,
      currency: query.currency,
      per_page: query.per_page,
      sort: isCatalogSort(sort) && sort !== "name_asc" ? sort : undefined,
      platform: read("platform"),
      region: read("region"),
      edition: read("edition"),
      min_price_minor: min,
      max_price_minor: max,
    }));
  }

  return (
    <form action="/catalog" onSubmit={apply} className="grid gap-4">
      <div className="grid gap-2">
        <label htmlFor={`${id}-sort`} className="text-sm font-semibold">Sort by</label>
        <select
          id={`${id}-sort`}
          name="sort"
          defaultValue={query.sort ?? "name_asc"}
          className="min-h-11 w-full rounded-lg border border-input bg-background px-2 text-sm text-foreground"
        >
          {Object.entries(catalogSorts).map(([value, name]) => (
            <option key={value} value={value}>{name}</option>
          ))}
        </select>
      </div>
      <Field id={`${id}-platform`} label="Platform" name="platform" defaultValue={query.platform} maxLength={catalogTextLimits.platform} />
      <Field id={`${id}-region`} label="Region" name="region" defaultValue={query.region} maxLength={catalogTextLimits.region} />
      <Field id={`${id}-edition`} label="Edition" name="edition" defaultValue={query.edition} maxLength={catalogTextLimits.edition} />
      <Field
        id={`${id}-min`} label={`Minimum price (${currency})`} name="min_price_minor"
        inputMode="decimal" defaultValue={catalogPriceInput(query.min_price_minor, currency)} error={errors.min}
      />
      <Field
        id={`${id}-max`} label={`Maximum price (${currency})`} name="max_price_minor"
        inputMode="decimal" defaultValue={catalogPriceInput(query.max_price_minor, currency)} error={errors.max}
      />
      <div className="grid gap-1">
        <Button type="submit">Apply filters</Button>
        <Button asChild variant="ghost">
          <Link href={resetHref} onClick={onApply}>Clear filters</Link>
        </Button>
      </div>
    </form>
  );
}

export function CatalogFilters({ query }: { query: CatalogQuery }) {
  const [open, setOpen] = useState(false);
  const formKey = catalogHref(query);

  useEffect(() => {
    const rail = window.matchMedia("(min-width: 875px)");
    const closeOnWide = (event: MediaQueryListEvent) => { if (event.matches) setOpen(false); };
    rail.addEventListener("change", closeOnWide);
    return () => rail.removeEventListener("change", closeOnWide);
  }, []);

  return (
    <>
      <aside aria-label="Catalog filters" className="hidden self-start rounded-xl border bg-card p-4 min-[875px]:block">
        <h2 className="mb-5 text-lg font-bold">Sort and filter</h2>
        <FilterForm key={formKey} query={query} />
      </aside>

      <div className="min-[875px]:hidden">
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <Button type="button" variant="outline">
              <SlidersHorizontal aria-hidden="true" /> Sort and filter
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-background/75" />
            <Dialog.Content className="fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto border-l bg-card p-5 shadow-xl" aria-describedby={undefined}>
              <div className="mb-4 flex items-center justify-between gap-2">
                <Dialog.Title className="text-xl font-bold">Sort and filter</Dialog.Title>
                <Dialog.Close asChild>
                  <Button type="button" variant="ghost" size="icon" aria-label="Close filters">
                    <X aria-hidden="true" />
                  </Button>
                </Dialog.Close>
              </div>
              <FilterForm key={formKey} query={query} onApply={() => setOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </>
  );
}
