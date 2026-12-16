import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { ApiPage } from "@/lib/api/types";
import { catalogHref, catalogPageLimit, type CatalogQuery } from "@/lib/catalog-query";

export function CatalogPagination({ meta, query }: { meta: ApiPage<unknown>["meta"]; query: CatalogQuery }) {
  const last = Math.min(meta.last_page, catalogPageLimit);
  const current = meta.current_page;

  if (last <= 1 && current === 1) return null;

  return (
    <nav aria-label="Catalog pagination" className="flex flex-wrap items-center justify-between gap-3">
      {current > 1 && (
        <Button asChild variant="outline">
          <Link href={catalogHref({ ...query, page: Math.min(current - 1, last) })}>Previous</Link>
        </Button>
      )}
      <span className="text-sm text-muted-foreground">
        {current <= last ? `Page ${current} of ${last}` : `Page ${current} is out of range`}
      </span>
      {current < last && (
        <Button asChild variant="outline">
          <Link href={catalogHref({ ...query, page: current + 1 })}>Next</Link>
        </Button>
      )}
    </nav>
  );
}
