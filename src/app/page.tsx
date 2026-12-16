import { PageContainer } from "@/components/layout/page-container";

export default function Home() {
  return (
    <PageContainer className="py-8 sm:py-12">
      <section className="rounded-2xl border border-border/65 bg-linear-to-br from-card to-secondary px-5 py-10 sm:px-10 sm:py-16">
        <h1 className="text-2xl leading-tight font-bold tracking-tight sm:text-[1.6875rem] wide:text-3xl">
          Game Key Marketplace
        </h1>
        <p className="mt-3 max-w-xl leading-6 text-muted-foreground">
          A marketplace for digital game keys from independent sellers.
        </p>
      </section>
    </PageContainer>
  );
}
