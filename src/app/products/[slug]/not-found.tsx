import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <PageContainer className="grid justify-items-start gap-4 py-8 sm:py-12">
      <h1 className="text-2xl font-bold tracking-tight wide:text-3xl">Product not found</h1>
      <Button asChild>
        <Link href="/catalog">Back to game catalog</Link>
      </Button>
    </PageContainer>
  );
}
