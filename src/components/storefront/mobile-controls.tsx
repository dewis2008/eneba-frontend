"use client";

import { Menu, Search } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { accountLinks, shopLinks } from "./links";
import { SearchForm } from "./search-form";

export function MenuControl() {
  return (
    <div className="md:hidden">
      <Drawer title="Menu" initialFocus="nav a[href]" trigger={<Button variant="ghost" size="icon" aria-label="Open menu"><Menu aria-hidden="true" /></Button>}>
        <nav aria-label="Mobile navigation">
          <ul className="grid gap-1">
            {[...shopLinks, ...accountLinks].map(({ href, label }) => (
              <li key={href}>
                <Dialog.Close asChild>
                  <Link href={href} type={undefined} className="flex min-h-11 items-center rounded-lg px-3 text-control hover:bg-accent">{label}</Link>
                </Dialog.Close>
              </li>
            ))}
          </ul>
        </nav>
      </Drawer>
    </div>
  );
}

export function SearchControl() {
  return (
    <div className="md:hidden">
      <Drawer title="Search" side="right" trigger={<Button variant="ghost" size="icon" aria-label="Open search"><Search aria-hidden="true" /></Button>}>
        <SearchForm inDrawer />
      </Drawer>
    </div>
  );
}
