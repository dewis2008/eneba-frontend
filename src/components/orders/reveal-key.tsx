"use client";

import { Copy, KeyRound, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { CheckoutTime } from "@/components/checkout/checkout-deadline";
import { Button } from "@/components/ui/button";
import type { OrderKeyMetadata } from "@/lib/api/checkout";
import { revealOrderKey } from "@/lib/api/orders";
import { ApiError } from "@/lib/api/types";

type Reveal = { kind: "loading" } | { kind: "shown"; key: string } | { kind: "error"; message: string };

type RevealKeyProps = {
  orderId: number;
  itemId: number;
  productName: string;
  metadata: OrderKeyMetadata;
  position: number;
};

function revealError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) return "This key is unavailable for this order.";
    if (error.status === 409) return "This key is not ready to reveal.";
  }

  return "Couldn’t reveal the key. Try again.";
}

export function RevealKey({ orderId, itemId, productName, metadata, position }: RevealKeyProps) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<Reveal>();
  const [revealedAt, setRevealedAt] = useState(metadata.revealed_at);
  const [clipboard, setClipboard] = useState<"copied" | "failed">();
  const activeReveal = useRef<AbortController | null>(null);

  const close = useCallback(() => {
    activeReveal.current?.abort();
    activeReveal.current = null;
    setOpen(false);
    setResult(undefined);
    setClipboard(undefined);
  }, []);

  useEffect(() => {
    if (!open) return;
    function closeWhenHidden() {
      if (document.hidden) close();
    }
    function closeRestoredPage(event: PageTransitionEvent) {
      if (event.persisted) close();
    }

    document.addEventListener("visibilitychange", closeWhenHidden);
    window.addEventListener("pagehide", close);
    window.addEventListener("pageshow", closeRestoredPage);
    window.addEventListener("popstate", close);
    return () => {
      activeReveal.current?.abort();
      document.removeEventListener("visibilitychange", closeWhenHidden);
      window.removeEventListener("pagehide", close);
      window.removeEventListener("pageshow", closeRestoredPage);
      window.removeEventListener("popstate", close);
    };
  }, [close, open]);

  async function reveal() {
    activeReveal.current?.abort();
    const controller = new AbortController();
    activeReveal.current = controller;
    setResult({ kind: "loading" });
    setClipboard(undefined);

    try {
      const response = await revealOrderKey(orderId, itemId, metadata.id, controller.signal);
      if (controller.signal.aborted) return;
      setRevealedAt(response.revealed_at);
      setResult({ kind: "shown", key: response.key });
    } catch (error) {
      if (controller.signal.aborted || (error instanceof ApiError && error.status === 401)) return;
      setResult({ kind: "error", message: revealError(error) });
    }
  }

  async function copy() {
    if (result?.kind !== "shown") return;
    const controller = activeReveal.current;
    try {
      await navigator.clipboard.writeText(result.key);
      if (!controller?.signal.aborted) setClipboard("copied");
    } catch {
      if (!controller?.signal.aborted) setClipboard("failed");
    }
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-background p-3">
      <div className="grid gap-1">
        <p className="text-sm font-semibold">Digital key {position}</p>
        <p className="text-sm text-muted-foreground">
          {revealedAt ? <>First revealed <CheckoutTime value={revealedAt} /></> : "Ready to reveal"}
        </p>
      </div>
      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) close();
          else {
            setOpen(true);
            void reveal();
          }
        }}
      >
        <Dialog.Trigger asChild>
          <Button type="button" variant="outline" aria-label={`Reveal key ${position} for ${productName}`}>
            <KeyRound aria-hidden="true" /> Reveal key
          </Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-background/80" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 grid max-h-[85dvh] w-[calc(100%-2.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-xl border bg-card p-5 shadow-xl" aria-describedby={undefined}>
            <div className="flex min-w-0 items-start justify-between gap-2">
              <Dialog.Title className="py-2 text-lg font-bold [overflow-wrap:anywhere]">{productName} · Key {position}</Dialog.Title>
              <Dialog.Close asChild>
                <Button type="button" variant="ghost" size="icon" aria-label="Close digital key">
                  <X aria-hidden="true" />
                </Button>
              </Dialog.Close>
            </div>
            {result?.kind === "loading" && <p role="status" className="text-sm text-muted-foreground">Revealing key…</p>}
            {result?.kind === "error" && (
              <div className="grid justify-items-start gap-3">
                <p role="alert" className="text-sm text-destructive">{result.message}</p>
                <Button type="button" variant="outline" onClick={reveal}>Try again</Button>
              </div>
            )}
            {result?.kind === "shown" && (
              <>
                <code className="block rounded-lg border bg-background p-3 text-base break-all select-all">{result.key}</code>
                <Button type="button" onClick={copy} className="justify-self-start">
                  <Copy aria-hidden="true" /> Copy key
                </Button>
                {clipboard === "copied" && <p role="status" className="text-sm text-muted-foreground">Key copied.</p>}
                {clipboard === "failed" && <p role="alert" className="text-sm text-destructive">Couldn’t copy. Select the key and copy it manually.</p>}
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </li>
  );
}
