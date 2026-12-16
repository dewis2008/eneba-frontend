import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";

export default function NotFound() {
  return (
    <PageContainer className="py-10 sm:py-16">
      <div className="grid max-w-lg justify-items-start gap-5">
        <h1 className="text-2xl font-bold tracking-tight wide:text-3xl">Page not found</h1>
        <Feedback title="This address is unavailable">
          Check the address or return to the homepage.
        </Feedback>
        <Button asChild>
          <Link href="/">Back to homepage</Link>
        </Button>
      </div>
    </PageContainer>
  );
}
