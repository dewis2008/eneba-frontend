import { PageContainer } from "@/components/layout/page-container";

export default function Loading() {
  return (
    <PageContainer className="pb-5 sm:pb-12">
      <div role="status" className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6">
        <div className="relative left-1/2 flex min-h-76 w-screen -translate-x-1/2 items-end bg-card p-5 sm:min-h-70 sm:items-center sm:p-9 lg:min-h-84 lg:p-12">
          <p className="text-xl font-semibold">Loading games…</p>
        </div>
        <div aria-hidden="true" className="grid gap-4 min-[601px]:grid-cols-3 wide:grid-cols-[repeat(auto-fill,minmax(12.5rem,1fr))]">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-28 rounded-md border border-border/60 bg-card motion-safe:animate-pulse min-[601px]:aspect-[5/7] min-[601px]:h-auto" />
          ))}
        </div>
      </div>
    </PageContainer>
  );
}
