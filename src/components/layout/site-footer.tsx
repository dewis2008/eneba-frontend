import Link from "next/link";
import { PageContainer } from "./page-container";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/55 bg-navigation">
      <PageContainer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4">
        <span className="text-sm font-semibold text-muted-foreground">
          Game Key Marketplace
        </span>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Home
          </Link>
          <Link href="/catalog" className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Catalog
          </Link>
        </nav>
      </PageContainer>
    </footer>
  );
}
