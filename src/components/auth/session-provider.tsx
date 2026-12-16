"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getAccount, logout, type Account } from "@/lib/api/auth";
import { sessionExpiredEvent } from "@/lib/api/browser";
import { ApiError } from "@/lib/api/types";

type Session =
  | { status: "loading" | "guest" | "error" }
  | { status: "signed-in"; account: Account };

interface SessionContextValue {
  session: Session;
  refresh: () => Promise<Account | null>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: "loading" });
  const activeCheck = useRef<AbortController | null>(null);

  const invalidate = useCallback(() => {
    activeCheck.current?.abort();
    setSession({ status: "guest" });
  }, []);

  const refresh = useCallback(async () => {
    activeCheck.current?.abort();
    const controller = new AbortController();
    activeCheck.current = controller;

    try {
      const account = await getAccount(controller.signal);
      if (controller.signal.aborted) return null;
      setSession({ status: "signed-in", account });
      return account;
    } catch (error) {
      if (controller.signal.aborted) return null;
      if (error instanceof ApiError && error.status === 401) {
        setSession({ status: "guest" });
        return null;
      }

      setSession({ status: "error" });
      throw error;
    } finally {
      if (activeCheck.current === controller) activeCheck.current = null;
    }
  }, []);

  useEffect(() => {
    window.addEventListener(sessionExpiredEvent, invalidate);
    const initialCheck = window.setTimeout(() => void refresh().catch(() => undefined), 0);

    return () => {
      window.clearTimeout(initialCheck);
      activeCheck.current?.abort();
      window.removeEventListener(sessionExpiredEvent, invalidate);
    };
  }, [invalidate, refresh]);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) throw error;
    }

    invalidate();
    await refresh();
  }, [invalidate, refresh]);

  return (
    <SessionContext.Provider value={{ session, refresh, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession requires a SessionProvider.");
  return context;
}
