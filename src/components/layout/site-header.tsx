import { Gamepad2, House, LayoutGrid, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AccountControls } from "@/components/auth/account-controls";
import { HeaderSearch } from "./header-search";
import { MobileNavigation } from "./mobile-navigation";
import { PageContainer } from "./page-container";

export function SiteHeader() {
  return (
    <header className="relative z-10 bg-background">
      <PageContainer className="flex min-h-17 items-center gap-2 wide:min-h-26 wide:max-w-[87rem] wide:gap-5">
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-sm wide:gap-3"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-highlight text-primary-foreground wide:size-11">
            <Gamepad2 aria-hidden="true" className="size-5 wide:size-6" />
          </span>
          <span className="leading-none">
            <span className="block text-lg font-bold tracking-tight wide:text-2xl">Game Key</span>{" "}
            <span className="block text-xs font-medium text-muted-foreground wide:text-sm">Marketplace</span>
          </span>
        </Link>

        <Suspense>
          <HeaderSearch />
        </Suspense>

        <div className="ml-auto hidden shrink-0 items-center wide:flex wide:gap-4">
          <Link
            href="/cart"
            aria-label="Cart"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:text-[#ffdc00]"
          >
            <ShoppingCart aria-hidden="true" size={26} strokeWidth={1.6} />
          </Link>
          <AccountControls />
        </div>
        <MobileNavigation />
      </PageContainer>

      <div className="hidden bg-navigation wide:block">
        <PageContainer className="wide:max-w-[87rem]">
          <nav aria-label="Main navigation" className="-ml-3 flex min-h-12 items-stretch gap-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 px-3 text-base font-medium text-muted-foreground hover:bg-[#1d0b51] hover:text-[#ffdc00]"
            >
              <House aria-hidden="true" size={17} strokeWidth={1.7} />
              Home
            </Link>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2.5 px-3 text-base font-medium text-muted-foreground hover:bg-[#1d0b51] hover:text-[#ffdc00]"
            >
              <LayoutGrid aria-hidden="true" size={17} strokeWidth={1.7} />
              Catalog
            </Link>
          </nav>
        </PageContainer>
      </div>
    </header>
  );
}
