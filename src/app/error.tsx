"use client";

import { useTransition } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";

export default function HomepageError({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();

  return (
    <PageContainer className="py-8 sm:py-12">
      <div className="grid max-w-lg justify-items-start gap-4">
        <Feedback title="Games couldn’t be loaded" variant="error" announce>
          Try again to reload the homepage collections.
        </Feedback>
        <Button type="button" pending={pending} onClick={() => startTransition(retry)}>
          {pending ? "Trying again…" : "Try again"}
        </Button>
      </div>
    </PageContainer>
  );
}
