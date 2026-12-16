"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { authHref } from "@/lib/auth-navigation";
import { useSession } from "./session-provider";

export function RequireBuyer({ children }: { children: ReactNode }) {
  const { session, refresh } = useSession();
  const cart = useCart();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (session.status === "guest") {
      const { search, hash } = window.location;
      router.replace(authHref("/login", `${pathname}${search}${hash}`));
    }
  }, [pathname, router, session.status]);

  if (session.status === "signed-in") {
    if (pathname !== "/checkout") return children;
    if (cart.error) return <div><Feedback title="Your cart couldn’t be transferred" variant="error" announce /><Button onClick={cart.retry}>Try again</Button></div>;
    return cart.ready ? children : <p role="status">Preparing your cart…</p>;
  }

  if (session.status === "error") {
    return (
      <div className="grid justify-items-start gap-4">
        <Feedback title="Your session couldn’t be checked" variant="error" announce />
        <Button type="button" onClick={() => void refresh().catch(() => undefined)}>Try again</Button>
      </div>
    );
  }

  return <p role="status">{session.status === "guest" ? "Opening sign-in…" : "Checking your session…"}</p>;
}
