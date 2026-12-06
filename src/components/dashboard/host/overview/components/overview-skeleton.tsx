import { Skeleton } from "@/components/ui/skeleton";

/** Loading placeholder that mirrors the overview layout. */
export function OverviewSkeleton() {
  return (
    <div aria-busy aria-label="Loading overview" className="space-y-10">
      <div className="grid grid-cols-2 gap-1.5 rounded-[22px] bg-background-muted p-1.5 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-4 rounded-[16px] bg-card p-5">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-8 w-32 rounded-lg" />
            <Skeleton className="h-3.5 w-28 rounded-md" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Skeleton className="h-96 rounded-[22px]" />
        <div className="space-y-10">
          <Skeleton className="h-48 rounded-[22px]" />
          <Skeleton className="h-56 rounded-[22px]" />
        </div>
      </div>
    </div>
  );
}
