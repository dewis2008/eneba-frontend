"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useEffect, useState } from "react";
import { AccountControls } from "@/components/auth/account-controls";
import { Button } from "@/components/ui/button";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const wideScreen = window.matchMedia("(min-width: 60rem)");
    function closeOnWideScreen(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }

    wideScreen.addEventListener("change", closeOnWideScreen);
    return () => wideScreen.removeEventListener("change", closeOnWideScreen);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button type="button" variant="ghost" size="icon" aria-label="Open menu" className="wide:hidden">
          <Menu aria-hidden="true" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-background/75" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-80 flex-col gap-6 overflow-y-auto border-l bg-card p-5 shadow-xl" aria-describedby={undefined}>
          <div className="flex items-center justify-between gap-4">
            <Dialog.Title className="text-xl font-bold">Menu</Dialog.Title>
            <Dialog.Close asChild>
              <Button type="button" variant="ghost" size="icon" aria-label="Close menu">
                <X aria-hidden="true" />
              </Button>
            </Dialog.Close>
          </div>
          <nav aria-label="Main navigation">
            <Dialog.Close asChild>
              <Link href="/" className="flex min-h-11 items-center rounded-md px-3 font-semibold hover:bg-muted">
                Home
              </Link>
            </Dialog.Close>
            <Dialog.Close asChild>
              <Link href="/catalog" className="flex min-h-11 items-center rounded-md px-3 font-semibold hover:bg-muted">
                Catalog
              </Link>
            </Dialog.Close>
            <Dialog.Close asChild>
              <Link href="/cart" className="flex min-h-11 items-center rounded-md px-3 font-semibold hover:bg-muted">
                Cart
              </Link>
            </Dialog.Close>
          </nav>
          <AccountControls mobile onNavigate={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
