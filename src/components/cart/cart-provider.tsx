"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useSession } from "@/components/auth/session-provider";
import * as api from "@/lib/api/cart";

type Details = { name: string; image: string | null; seller: string };
type GuestItem = api.CartItem & { details?: Details };
type CartState = {
  cart: api.Cart | undefined; ready: boolean; error: boolean; retry: () => void; refresh: () => Promise<void>;
  add: (item: GuestItem) => Promise<void>; update: (id: number, quantity: number) => Promise<void>; remove: (id: number) => Promise<void>;
  details: Record<number, Details>;
};
const Context = createContext<CartState | null>(null);
const guestKey = "marketplace:guest-cart";
const detailsKey = "marketplace:cart-details";
function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || "") as T; } catch { return fallback; }
}
function save(key: string, value: unknown) { localStorage.setItem(key, JSON.stringify(value)); }

export function CartProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const [cart, setCart] = useState<api.Cart>();
  const [details, setDetails] = useState<Record<number, Details>>({});
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const status = session.status;
  const accountId = session.status === "signed-in" ? session.account.id : null;
  const sessionKey = status === "guest" ? "guest" : status === "signed-in" ? `buyer:${accountId}` : "";
  const ready = Boolean(sessionKey) && loadedKey === sessionKey;

  useEffect(() => {
    if (status !== "guest" && status !== "signed-in") return;
    let cancelled = false;
    async function load() {
      setLoadedKey(""); setError(false);
      try {
        setDetails(read(detailsKey, {}));
        const guest = read<GuestItem[]>(guestKey, []);
        if (status === "guest") {
          if (!cancelled) setCart({ id: null, items: guest });
        } else {
          let server = await api.getCart();
          for (const item of guest) {
            // Each successful transfer is removed immediately, making retries safe.
            const existing = server.items.find((line) => line.offer_id === item.offer_id);
            if (!existing) server = await api.putCartOffer(item.offer_id, item.quantity);
            else if (existing.quantity < item.quantity) server = await api.updateCartItem(existing.id, item.quantity);
            save(guestKey, read<GuestItem[]>(guestKey, []).filter((line) => line.offer_id !== item.offer_id));
          }
          if (!cancelled) setCart(server);
        }
        if (!cancelled) setLoadedKey(sessionKey);
      } catch { if (!cancelled) { setError(true); setLoadedKey(""); } }
    }
    void load();
    return () => { cancelled = true; };
  }, [status, accountId, sessionKey, attempt]);

  const refresh = useCallback(async () => {
    if (status !== "signed-in") return;
    try {
      setCart(await api.getCart());
      setError(false);
    } catch {
      // Do not continue displaying a cart that may already have been checked out.
      setCart(undefined);
      setLoadedKey("");
      setError(true);
    }
  }, [status]);

  const add = useCallback(async (item: GuestItem) => {
    if (!ready || !cart) throw new Error("Cart is not ready");
    if (item.details) {
      const next = { ...details, [item.offer_id]: item.details }; save(detailsKey, next); setDetails(next);
    }
    if (cart.items.some((line) => line.offer_id === item.offer_id)) return;
    if (cart.items.length >= 50) throw new Error("Cart is full");
    if (status === "guest") {
      const items = [...cart.items, item]; save(guestKey, items); setCart({ id: null, items });
    } else setCart(await api.addCartOffer(item.offer_id));
  }, [cart, details, ready, status]);
  const update = useCallback(async (id: number, quantity: number) => {
    if (!cart || !ready) throw new Error("Cart is not ready");
    if (status === "guest") { const items = cart.items.map((item) => item.id === id ? { ...item, quantity } : item); save(guestKey, items); setCart({ id: null, items }); }
    else setCart(await api.updateCartItem(id, quantity));
  }, [cart, ready, status]);
  const remove = useCallback(async (id: number) => {
    if (!cart || !ready) throw new Error("Cart is not ready");
    if (status === "guest") { const items = cart.items.filter((item) => item.id !== id); save(guestKey, items); setCart({ id: null, items }); }
    else { await api.removeCartItem(id); setCart(await api.getCart()); }
  }, [cart, ready, status]);
  return <Context.Provider value={{ cart, ready, error, retry: () => setAttempt((n) => n + 1), refresh, add, update, remove, details }}>{children}</Context.Provider>;
}
export function useCart() { const value = useContext(Context); if (!value) throw new Error("CartProvider missing"); return value; }
