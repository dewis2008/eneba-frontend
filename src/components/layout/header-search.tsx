"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useId, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { getProducts, type PricedProduct } from "@/lib/api/catalog";
import { catalogCurrency, catalogHref, catalogTextLimits } from "@/lib/catalog-query";
import { productHref } from "@/lib/offer-query";
import { cn } from "@/lib/utils";

type SearchBoxProps = {
  initialQuery: string;
  currency?: string;
  onNavigate?: () => void;
};

type SearchResults = {
  term: string;
  products: PricedProduct[];
  failed?: boolean;
};

function SearchBox({ initialQuery, currency, onNavigate }: SearchBoxProps) {
  const router = useRouter();
  const id = useId();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [results, setResults] = useState<SearchResults>();
  const term = query.trim();
  const showResults = open && term.length > 0;
  const current = results?.term === term ? results : undefined;
  const products = current?.products ?? [];
  const selected = showResults ? products[active] : undefined;
  const selectedId = selected ? `${id}-option-${selected.id}` : undefined;

  useEffect(() => {
    if (!showResults) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await getProducts({ q: term, currency, per_page: 5 }, controller.signal);
        if (!controller.signal.aborted) setResults({ term, products: data.slice(0, 5) });
      } catch {
        if (!controller.signal.aborted) setResults({ term, products: [], failed: true });
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [currency, showResults, term]);

  useEffect(() => {
    if (selectedId) document.getElementById(selectedId)?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  function navigate(href: string) {
    setOpen(false);
    setActive(-1);
    onNavigate?.();
    router.push(href);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(selected ? productHref(selected.slug) : catalogHref({ q: term, currency }));
  }

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && showResults) {
      event.preventDefault();
      setOpen(false);
      setActive(-1);
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    setOpen(true);
    if (!products.length) return;

    setActive((index) => {
      if (event.key === "ArrowDown") return (index + 1) % products.length;
      return index <= 0 ? products.length - 1 : index - 1;
    });
  }

  const status = !current
    ? "Searching…"
    : current.failed
      ? "Suggestions are unavailable. Submit to search the catalog."
      : products.length === 0
        ? "No suggestions found."
        : "";

  return (
    <form
      action="/catalog"
      role="search"
      aria-label="Game search"
      onSubmit={submit}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setActive(-1);
        }
      }}
      className="relative min-w-0"
    >
      {currency && <input type="hidden" name="currency" value={currency} />}
      <div className="flex items-center border border-white bg-transparent focus-within:ring-2 focus-within:ring-ring">
        <label htmlFor={`${id}-input`} className="ml-4 shrink-0 cursor-text">
          <Search aria-hidden="true" className="size-6" strokeWidth={1.7} />
          <span className="sr-only">Search games</span>
        </label>
        <input
          id={`${id}-input`}
          type="search"
          name="q"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onPointerDown={() => setOpen(true)}
          onKeyDown={onSearchKeyDown}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showResults}
          aria-controls={`${id}-results`}
          aria-activedescendant={selectedId}
          autoComplete="off"
          maxLength={catalogTextLimits.q}
          placeholder="Search for games, top-ups and more"
          className="min-h-14 w-full min-w-0 px-3 text-base font-bold outline-none placeholder:text-[#ad9cdb] placeholder:opacity-100 focus-visible:outline-none wide:text-lg"
        />
      </div>
      <div hidden={!showResults} className="absolute inset-x-0 top-full z-30 mt-2 max-h-[60dvh] overflow-y-auto rounded-lg border bg-popover shadow-xl">
        {status && <p role="status" className="px-3 py-3 text-sm text-muted-foreground">{status}</p>}
        <ul id={`${id}-results`} role="listbox" aria-label="Game suggestions">
          {products.map((product, index) => (
            <li
              key={product.id}
              id={`${id}-option-${product.id}`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => navigate(productHref(product.slug))}
              className={cn(
                "grid min-h-11 cursor-pointer content-center gap-1 px-3 py-2 text-sm [overflow-wrap:anywhere] hover:bg-accent",
                index === active && "bg-accent",
              )}
            >
              <span className="font-semibold">{product.name}</span>
              <span className="text-xs text-muted-foreground">{product.platform} · {product.region}</span>
            </li>
          ))}
        </ul>
      </div>
    </form>
  );
}

function SearchControls({ initialQuery, currency }: SearchBoxProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 60rem)");
    const closeOnWide = (event: MediaQueryListEvent) => { if (event.matches) setOpen(false); };
    wide.addEventListener("change", closeOnWide);
    return () => wide.removeEventListener("change", closeOnWide);
  }, []);

  return (
    <>
      <div className="hidden min-w-0 max-w-[34.5rem] flex-1 wide:block">
        <SearchBox initialQuery={initialQuery} currency={currency} />
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <Button type="button" size="icon" variant="ghost" aria-label="Open search" className="ml-auto wide:hidden">
            <Search aria-hidden="true" />
          </Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-background/75" />
          <Dialog.Content className="fixed inset-x-0 top-0 z-50 border-b bg-card p-4 shadow-xl" aria-describedby={undefined}>
            <div className="flex items-center gap-2">
              <Dialog.Title className="sr-only">Search games</Dialog.Title>
              <div className="min-w-0 flex-1">
                <SearchBox initialQuery={initialQuery} currency={currency} onNavigate={() => setOpen(false)} />
              </div>
              <Dialog.Close asChild>
                <Button type="button" variant="ghost" size="icon" aria-label="Close search">
                  <X aria-hidden="true" />
                </Button>
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

export function HeaderSearch() {
  const params = useSearchParams();
  const pathname = usePathname();
  const currency = catalogCurrency(params.get("currency"));
  const query = pathname === "/catalog" ? (params.get("q") ?? "").slice(0, catalogTextLimits.q) : "";

  return <SearchControls initialQuery={query} currency={currency} key={JSON.stringify([pathname, query, currency])} />;
}
