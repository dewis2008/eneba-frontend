import { ShoppingCart, UserRound } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Brand } from "./brand";
import { shopLinks } from "./links";
import { MenuControl, SearchControl } from "./mobile-controls";
import { SearchForm } from "./search-form";

export function SiteHeader() {
  return (
    <header className="border-b bg-header">
      <div className="site-container flex h-[3.75rem] items-center sm:gap-3 md:h-16 md:gap-6 lg:h-[4.5rem] lg:gap-8">
        <MenuControl />
        <div className="mr-auto shrink-0 md:mr-0"><Brand /></div>
        <div className="mx-auto hidden flex-1 md:block lg:max-w-[38rem]"><SearchForm /></div>
        <SearchControl />
        <div className="hidden items-center gap-1 md:flex lg:gap-2">
          <Button asChild variant="ghost"><Link href="/account"><UserRound aria-hidden="true" />Account</Link></Button>
          <Button asChild variant="ghost"><Link href="/cart"><ShoppingCart aria-hidden="true" />Cart</Link></Button>
        </div>
        <div className="flex md:hidden">
          <Button asChild variant="ghost" size="icon"><Link href="/cart" aria-label="Cart"><ShoppingCart aria-hidden="true" /></Link></Button>
          <Button asChild variant="ghost" size="icon"><Link href="/account" aria-label="Account"><UserRound aria-hidden="true" /></Link></Button>
        </div>
      </div>
      <nav className="relative hidden bg-background before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:border-t md:block" aria-label="Shop">
        <ul className="site-container flex min-h-11 items-center gap-1 lg:gap-3">
          {shopLinks.map(({ href, label }, index) => (
            <li key={href}>
              <Link href={href} className={`flex min-h-11 items-center rounded-lg px-3 text-control transition-colors hover:bg-accent hover:text-foreground ${index === 0 ? "text-primary" : "text-muted-foreground"}`}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
