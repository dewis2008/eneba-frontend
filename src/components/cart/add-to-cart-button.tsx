"use client";

import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { useSession } from "@/components/auth/session-provider";
import { Button } from "@/components/ui/button";
import { addCartOffer, getCart } from "@/lib/api/cart";
import { ApiError } from "@/lib/api/types";
import { authHref } from "@/lib/auth-navigation";

function addErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) return "This offer is no longer available. Reload to see current offers.";
    if (error.status === 409) return "Your cart can hold up to 50 distinct offers.";
    if (error.status === 422) return "This offer couldn’t be added. Reload to see current offers.";
  }
  return "Couldn’t confirm the offer was added. Try again.";
}

export function AddToCartButton({
  offerId, sellerName, returnHref,
}: { offerId: number; sellerName: string; returnHref: string }) {
  const { session, refresh } = useSession();
  const router = useRouter();
  const inFlight = useRef(false);
  const [adding, setAdding] = useState(false);
  const [navigating, startNavigation] = useTransition();
  const [error, setError] = useState<string>();

  function goToLogin() {
    startNavigation(() => router.push(authHref("/login", returnHref)));
  }

  async function add() {
    if (inFlight.current) return;
    if (session.status === "guest") {
      goToLogin();
      return;
    }

    inFlight.current = true;
    setAdding(true);
    setError(undefined);

    try {
      if (session.status !== "signed-in" && !await refresh()) {
        goToLogin();
        return;
      }

      const cart = await getCart();
      if (!cart.items.some((item) => item.offer_id === offerId)) {
        await addCartOffer(offerId);
      }
      startNavigation(() => router.push("/cart"));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) goToLogin();
      else setError(addErrorMessage(error));
    } finally {
      inFlight.current = false;
      setAdding(false);
    }
  }

  return (
    <div className="grid min-w-0 justify-items-start gap-2 min-[601px]:justify-items-end">
      <Button
        type="button"
        pending={adding || navigating}
        disabled={session.status === "loading"}
        aria-label={`Add to cart from ${sellerName}`}
        onClick={add}
      >
        <ShoppingCart aria-hidden="true" />
        {adding ? "Adding…" : "Add to cart"}
      </Button>
      {error && <p role="alert" className="max-w-60 text-sm text-destructive min-[601px]:text-right">{error}</p>}
    </div>
  );
}
