import { Gamepad2, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AccountControls } from "@/components/auth/account-controls";
import { HeaderSearch } from "./header-search";
import { MobileNavigation } from "./mobile-navigation";
import { PageContainer } from "./page-container";

export function SiteHeader() {
  return (
    <header className="border-b border-border/55 bg-card">
      <PageContainer className="flex min-h-14 items-center justify-between gap-2 wide:gap-6 wide:min-h-20">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2 rounded-sm text-sm font-bold tracking-tight wide:gap-3 wide:text-base"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Gamepad2 aria-hidden="true" size={18} />
          </span>
          Game Key Marketplace
        </Link>

        <Suspense>
          <HeaderSearch />
        </Suspense>

        <nav aria-label="Main navigation" className="hidden items-center wide:flex">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-md px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground motion-reduce:transition-none"
          >
            Home
          </Link>
          <Link
            href="/catalog"
            className="inline-flex min-h-11 items-center rounded-md px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground motion-reduce:transition-none"
          >
            Catalog
          </Link>
          <Link
            href="/cart"
            aria-label="Cart"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground motion-reduce:transition-none"
          >
            <ShoppingCart aria-hidden="true" size={20} />
          </Link>
        </nav>

        <AccountControls />
        <MobileNavigation />
      </PageContainer>
    </header>
  );
}
