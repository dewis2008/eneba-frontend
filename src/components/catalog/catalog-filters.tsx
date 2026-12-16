"use client";

import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useId, useState, type FormEvent } from "react";
import type { CatalogFilterOptions } from "@/lib/api/catalog";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import {
  catalogHref, catalogPriceBounds, catalogPriceInput, catalogSorts,
  isCatalogSort, type CatalogQuery,
} from "@/lib/catalog-query";

function FilterForm({ query, options, onApply }: { query: CatalogQuery; options: CatalogFilterOptions; onApply?: () => void }) {
  const router = useRouter();
  const id = useId();
  const [errors, setErrors] = useState<{ min?: string; max?: string }>({});
  const currency = query.currency ?? "EUR";
  const resetHref = catalogHref({ q: query.q, currency: query.currency, per_page: query.per_page });

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (field: string) => String(form.get(field) ?? "").trim();
    const { min, max, errors: nextErrors } = catalogPriceBounds(
      read("min_price_minor"), read("max_price_minor"), currency,
    );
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
      platform: form.getAll("platform").map(String),
      region: form.getAll("region").map(String),
      edition: form.getAll("edition").map(String),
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
      {(["platform", "edition", "region"] as const).map((field) => (
        <fieldset key={field} className="grid gap-2 border-t pt-4">
          <legend className="px-1 text-sm font-semibold capitalize">{field}</legend>
          <div className="grid max-h-48 gap-2 overflow-y-auto">
            {Array.from(new Set([...options[field], ...(query[field] ?? [])])).map((value) => (
              <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" name={field} value={value} defaultChecked={query[field]?.includes(value)} className="size-4 accent-primary" />
                <span>{value}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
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

export function CatalogFilters({ query, options }: { query: CatalogQuery; options: CatalogFilterOptions }) {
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
        <FilterForm key={formKey} query={query} options={options} />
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
              <FilterForm key={formKey} query={query} options={options} onApply={() => setOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </>
  );
}
