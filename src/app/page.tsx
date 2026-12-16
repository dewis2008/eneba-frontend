import { Suspense } from "react";
import HomepageLoading from "@/components/catalog/homepage-loading";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { connection } from "next/server";
import { HomepageSection } from "@/components/catalog/homepage-section";
import { PageContainer } from "@/components/layout/page-container";
import { Feedback } from "@/components/ui/feedback";
import { getHomepage } from "@/lib/api/catalog";

export default async function Home() {
  await connection();

  return (
    <Suspense fallback={<HomepageLoading />}>
      <HomepageCollections />
    </Suspense>
  );
}

async function HomepageCollections() {
  const blocks = (await getHomepage()).filter((block) => block.products.length > 0);

  return (
    <PageContainer className="grid grid-cols-[minmax(0,1fr)]">
      <h1 className="sr-only">Game Key Marketplace</h1>
      {blocks.length > 0 ? (
        blocks.map((block, index) => (
          <HomepageSection key={block.id} block={block} lead={index === 0} alternate={index % 2 === 1} />
        ))
      ) : (
        <Feedback title="No games to show yet">
          <p>Check back later for new collections.</p>
          <Button asChild variant="link" className="mt-2 px-0">
            <Link href="/catalog">Browse catalog</Link>
          </Button>
        </Feedback>
      )}
    </PageContainer>
  );
}
