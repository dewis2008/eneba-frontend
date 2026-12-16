import { Suspense } from "react";
import HomepageLoading from "@/components/catalog/homepage-loading";
import Link from "next/link";
import Image from "next/image";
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
      <div className="relative left-1/2 h-40 w-screen -translate-x-1/2 overflow-hidden bg-[#122d30] sm:h-70 lg:h-84">
        <Image src="/elden-ring-banner.jpg" alt="Elden Ring" fill sizes="100vw" priority className="object-cover object-center" />
      </div>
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
