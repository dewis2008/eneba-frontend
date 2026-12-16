import { Gamepad2 } from "lucide-react";
import Link from "next/link";
import { MobileNavigation } from "./mobile-navigation";
import { PageContainer } from "./page-container";

export function SiteHeader() {
  return (
    <header className="border-b border-border/55 bg-card">
      <PageContainer className="flex min-h-14 items-center justify-between gap-4 wide:min-h-20">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-3 rounded-sm font-bold tracking-tight"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Gamepad2 aria-hidden="true" size={18} />
          </span>
          Game Key Marketplace
        </Link>

        <nav aria-label="Main navigation" className="hidden wide:block">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-md px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground motion-reduce:transition-none"
          >
            Home
          </Link>
        </nav>

        <MobileNavigation />
      </PageContainer>
    </header>
  );
}
