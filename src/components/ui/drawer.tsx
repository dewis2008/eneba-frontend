"use client";

import type { ReactElement, ReactNode } from "react";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Button } from "./button";

export function Drawer({ title, trigger, children, initialFocus, side = "left" }: {
  title: string;
  trigger: ReactElement;
  children: ReactNode;
  initialFocus?: string;
  side?: "left" | "right";
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-backdrop fixed inset-0 z-30 bg-footer/75" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            if (!initialFocus || !(event.currentTarget instanceof HTMLElement)) return;
            const target = event.currentTarget.querySelector<HTMLElement>(initialFocus);
            if (!target) return;
            event.preventDefault();
            target.focus();
          }}
          className={`drawer-panel fixed inset-y-0 z-40 w-full max-w-sm overflow-y-auto bg-header p-4 shadow-overlay sm:p-6 ${
            side === "right" ? "right-0 border-l [--drawer-offset:100%]" : "left-0 border-r"
          }`}
        >
          <Dialog.Title className="mb-6 flex min-h-11 items-center pr-14 text-section font-bold">{title}</Dialog.Title>
          {children}
          <Dialog.Close asChild>
            <Button className="absolute top-4 right-4 sm:top-6 sm:right-6" variant="ghost" size="icon" aria-label={`Close ${title.toLowerCase()}`}>
              <X aria-hidden="true" />
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
