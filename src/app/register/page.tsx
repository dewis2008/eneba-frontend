import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { PageContainer } from "@/components/layout/page-container";
import { safeReturnPath } from "@/lib/auth-navigation";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { next } = await searchParams;

  return (
    <PageContainer className="flex justify-center py-8 sm:py-14">
      <AuthForm mode="register" destination={safeReturnPath(typeof next === "string" ? next : undefined)} />
    </PageContainer>
  );
}
