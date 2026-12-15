"use client";

import type { Account } from "@/lib/api/contracts";
import { SessionRead } from "@/components/storefront/session-read";
import { EmptyState } from "@/components/ui/states";

export function AccountSummary() {
  return (
    <SessionRead<Account> path="/api/me" label="your account" signedOut={<EmptyState title="You’re signed out" message="Your account details appear here when you have an active session." />}>
      {(account) => (
        <div className="rounded-xl border bg-card p-4 sm:p-6">
          <h2 className="text-card-title font-semibold">{account.name}</h2>
          <p className="mt-1 wrap-anywhere text-muted-foreground">{account.email}</p>
        </div>
      )}
    </SessionRead>
  );
}
