"use client";

import { LogOut, Package } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { authHref, safeReturnPath } from "@/lib/auth-navigation";
import { cn } from "@/lib/utils";
import { useSession } from "./session-provider";

type AccountControlsProps = {
  mobile?: boolean;
  onNavigate?: () => void;
};

export function AccountControls({ mobile = false, onNavigate }: AccountControlsProps) {
  const { session, signOut, refresh } = useSession();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleSignOut() {
    setPending(true);
    setFailed(false);
    try {
      await signOut();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  function goToAccount(event: MouseEvent<HTMLAnchorElement>, route: "/login" | "/register") {
    const { pathname, search, hash } = window.location;
    const destination = safeReturnPath(pathname + search + hash);
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || destination === "/") {
      onNavigate?.();
      return;
    }

    event.preventDefault();
    onNavigate?.();
    router.push(authHref(route, destination));
  }

  const layout = cn(
    "relative min-w-0 items-center gap-2",
    mobile ? "grid rounded-lg border border-border/60 p-3" : "hidden shrink-0 wide:flex",
  );

  if (session.status === "loading") {
    return <div className={layout}><span role="status" className="sr-only">Checking account…</span></div>;
  }

  if (session.status === "error") {
    return (
      <div className={layout}>
        <Button type="button" variant="outline" onClick={() => void refresh().catch(() => undefined)}>
          Retry account
        </Button>
      </div>
    );
  }

  return (
    <div className={layout} aria-label="Buyer account" role="group">
      {session.status === "signed-in" ? (
        <>
          <span className={cn("min-w-0 text-sm font-semibold text-muted-foreground", mobile ? "[overflow-wrap:anywhere]" : "max-w-24 truncate")} title={session.account.name}>
            {session.account.name}
          </span>
          <Button asChild variant="ghost">
            <Link href="/orders" onClick={onNavigate}>
              <Package aria-hidden="true" />
              Orders
            </Link>
          </Button>
          <Button type="button" variant="outline" pending={pending} onClick={handleSignOut}>
            <LogOut aria-hidden="true" />
            {pending ? "Signing out…" : "Sign out"}
          </Button>
          {failed && (
            <div className={mobile ? "" : "absolute right-0 top-full z-30 mt-2 w-64"}>
              <Feedback title="Couldn’t sign out" variant="error" announce>Try again.</Feedback>
            </div>
          )}
        </>
      ) : (
        <>
          <Button asChild variant="outline">
            <Link href="/login" onClick={(event) => goToAccount(event, "/login")}>Log in</Link>
          </Button>
          <Button asChild>
            <Link href="/register" onClick={(event) => goToAccount(event, "/register")}>Register</Link>
          </Button>
        </>
      )}
    </div>
  );
}
