"use client";

import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { CatalogFilterOptions } from "@/lib/api/catalog";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import {
  catalogHref, catalogPriceBounds, catalogPriceInput, catalogSorts,
  isCatalogSort, type CatalogQuery,
} from "@/lib/catalog-query";

function FilterForm({ query, options }: { query: CatalogQuery; options: CatalogFilterOptions }) {
  const router = useRouter();
  const id = useId();
  const [errors, setErrors] = useState<{ min?: string; max?: string }>({});
  const currency = query.currency ?? "EUR";
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    const form = formRef.current;
    if (!form || form.contains(document.activeElement) || timer.current) return;
    for (const field of ["platform", "edition", "region"] as const) {
      form.querySelectorAll<HTMLInputElement>(`input[name="${field}"]`).forEach((input) => {
        input.checked = query[field]?.includes(input.value) ?? false;
      });
    }
    const sort = form.elements.namedItem("sort") as HTMLSelectElement | null;
    const min = form.elements.namedItem("min_price_minor") as HTMLInputElement | null;
    const max = form.elements.namedItem("max_price_minor") as HTMLInputElement | null;
    if (sort) sort.value = query.sort ?? "name_asc";
    if (min) min.value = catalogPriceInput(query.min_price_minor, currency);
    if (max) max.value = catalogPriceInput(query.max_price_minor, currency);
  }, [query, currency]);

  function apply(element: HTMLFormElement) {
    const form = new FormData(element);
    const read = (field: string) => String(form.get(field) ?? "").trim();
    const { min, max, errors: nextErrors } = catalogPriceBounds(
      read("min_price_minor"), read("max_price_minor"), currency,
    );
    setErrors(nextErrors);
    if (nextErrors.min || nextErrors.max) return;

    const sort = read("sort");
    router.replace(catalogHref({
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

  function change(event: FormEvent<HTMLFormElement>) {
    const element = event.currentTarget;
    const target = event.target as HTMLInputElement;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (target.name === "min_price_minor" || target.name === "max_price_minor") {
      timer.current = setTimeout(() => { timer.current = null; apply(element); }, 500);
    } else {
      apply(element);
    }
  }

  return (
    <form ref={formRef} action="/catalog" onChange={change} onSubmit={(event) => { event.preventDefault(); if (timer.current) clearTimeout(timer.current); timer.current = null; apply(event.currentTarget); }} className="text-white">
      <details open data-price-section className="group border-b-2 border-[#4015a5] bg-[#5023c6]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-5 py-4 text-base font-bold marker:content-none focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white [&::-webkit-details-marker]:hidden">
          Price range ({currency}) <ChevronDown aria-hidden="true" className="size-5 shrink-0 group-open:rotate-180" />
        </summary>
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 px-5 pb-5">
          <Field id={`${id}-min`} label={<span className="sr-only">Minimum price ({currency})</span>} name="min_price_minor" inputMode="decimal" defaultValue={catalogPriceInput(query.min_price_minor, currency)} error={errors.min} className="rounded-none border-[#341087] bg-[#401a9c] px-2 text-white placeholder:text-white/60" />
          <span aria-hidden="true" className="pt-3">-</span>
          <Field id={`${id}-max`} label={<span className="sr-only">Maximum price ({currency})</span>} name="max_price_minor" inputMode="decimal" defaultValue={catalogPriceInput(query.max_price_minor, currency)} error={errors.max} className="rounded-none border-[#341087] bg-[#401a9c] px-2 text-white placeholder:text-white/60" />
        </div>
      </details>
      {(["platform", "edition", "region"] as const).map((field) => (
        <details key={field} open className="group border-b-2 border-[#4015a5] bg-[#5023c6]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-5 py-4 text-base font-bold capitalize marker:content-none focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white [&::-webkit-details-marker]:hidden">
            {field === "platform" ? "Platforms" : field === "region" ? "Regions" : "Edition"}
            <ChevronDown aria-hidden="true" className="size-5 shrink-0 group-open:rotate-180" />
          </summary>
          <div className="grid max-h-48 gap-3 overflow-y-auto px-5 pb-5">
            {Array.from(new Set([...options[field], ...(query[field] ?? [])])).map((value) => (
              <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" name={field} value={value} defaultChecked={query[field]?.includes(value)} className="size-4 accent-[#6ee7c8]" />
                <span>{value}</span>
              </label>
            ))}
          </div>
        </details>
      ))}
      <div className="grid gap-2 bg-[#5023c6] px-5 py-4">
        <label htmlFor={`${id}-sort`} className="text-base font-bold">Sort by</label>
        <select
          id={`${id}-sort`}
          name="sort"
          defaultValue={query.sort ?? "name_asc"}
          className="min-h-11 w-full border border-[#341087] bg-[#401a9c] px-2 text-sm text-white"
        >
          {Object.entries(catalogSorts).map(([value, name]) => (
            <option key={value} value={value}>{name}</option>
          ))}
        </select>
      </div>
    </form>
  );
}

export function CatalogFilters({ query, options }: { query: CatalogQuery; options: CatalogFilterOptions }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const rail = window.matchMedia("(min-width: 875px)");
    const closeOnWide = (event: MediaQueryListEvent) => { if (event.matches) setOpen(false); };
    rail.addEventListener("change", closeOnWide);
    return () => rail.removeEventListener("change", closeOnWide);
  }, []);

  return (
    <>
      <aside aria-label="Catalog filters" className="hidden self-start min-[875px]:block">
        <FilterForm query={query} options={options} />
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
              <FilterForm query={query} options={options} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </>
  );
}
