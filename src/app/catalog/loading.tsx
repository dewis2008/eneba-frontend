import { Skeleton } from "@/components/ui/states";

export default function CatalogLoading() {
  return (
    <div className="space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading games</span>
      <Skeleton className="h-10 w-48" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 12 }, (_, index) => <Skeleton className="h-36" key={index} />)}
      </div>
    </div>
  );
}
