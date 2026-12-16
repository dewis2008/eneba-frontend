"use client";

import { useTransition } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";

export default function CatalogError({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();

  return (
    <PageContainer className="grid justify-items-start gap-4 py-8 sm:py-12">
      <Feedback title="The catalog couldn’t be loaded" variant="error" announce>
        Try again to reload the results.
      </Feedback>
      <Button type="button" pending={pending} onClick={() => startTransition(retry)}>
        {pending ? "Trying again…" : "Try again"}
      </Button>
    </PageContainer>
  );
}
