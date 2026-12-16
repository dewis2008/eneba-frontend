import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ProductGrid } from "@/components/catalog/product-grid";
import { PageContainer } from "@/components/layout/page-container";
import { Feedback } from "@/components/ui/feedback";
import { getHomepage } from "@/lib/api/catalog";

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const block = (await getHomepage()).find((item) => item.slug === slug);
  if (!block) notFound();

  return (
    <PageContainer className="grid gap-6 py-8 sm:py-12">
      <div>
        <h1 id="collection-title" className="text-2xl font-bold tracking-tight sm:text-3xl">{block.title}</h1>
        {block.description && <p className="mt-2 text-muted-foreground">{block.description}</p>}
      </div>
      {block.products.length > 0 ? (
        <ProductGrid products={block.products} labelledBy="collection-title" layout="results" />
      ) : (
        <Feedback title="No games to show yet">Check back later for new games.</Feedback>
      )}
    </PageContainer>
  );
}
