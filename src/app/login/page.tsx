import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { safeReturnPath } from "@/lib/auth-navigation";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;

  return (
    <AuthPageShell welcome={<>Hi!<br />It’s nice to see you!</>}>
      <AuthForm mode="login" destination={safeReturnPath(typeof next === "string" ? next : undefined)} />
    </AuthPageShell>
  );
}
