import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { safeReturnPath } from "@/lib/auth-navigation";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { next } = await searchParams;

  return (
    <AuthPageShell welcome={<>Hi!<br />Welcome aboard!</>}>
      <AuthForm mode="register" destination={safeReturnPath(typeof next === "string" ? next : undefined)} />
    </AuthPageShell>
  );
}
