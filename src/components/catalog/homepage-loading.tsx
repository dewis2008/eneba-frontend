import { PageContainer } from "@/components/layout/page-container";

export default function Loading() {
  return (
    <PageContainer className="py-8 sm:py-12">
      <div role="status" className="rounded-2xl border border-border/65 bg-card p-5 sm:p-8">
        <p className="font-semibold">Loading games…</p>
        <div aria-hidden="true" className="mt-5 grid grid-cols-3 gap-4">
          {[0, 1, 2].map((index) => (
            <div key={index} className="aspect-[5/7] w-full max-w-50 rounded-xl bg-muted motion-safe:animate-pulse" />
          ))}
        </div>
      </div>
    </PageContainer>
  );
}
