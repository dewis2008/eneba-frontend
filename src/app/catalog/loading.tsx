import { PageContainer } from "@/components/layout/page-container";

export default function CatalogLoading() {
  return (
    <PageContainer className="grid gap-4 py-8 sm:py-12">
      <h1 className="text-2xl font-bold tracking-tight wide:text-3xl">Game catalog</h1>
      <p role="status" className="rounded-xl border bg-card p-5 text-muted-foreground">Loading games…</p>
    </PageContainer>
  );
}
