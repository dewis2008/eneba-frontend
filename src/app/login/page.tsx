import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { PageContainer } from "@/components/layout/page-container";
import { safeReturnPath } from "@/lib/auth-navigation";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;

  return (
    <PageContainer className="flex justify-center py-8 sm:py-14">
      <AuthForm mode="login" destination={safeReturnPath(typeof next === "string" ? next : undefined)} />
    </PageContainer>
  );
}
