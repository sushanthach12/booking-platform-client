import { Skeleton } from "@/components/ui/skeleton";

/** Loading placeholder that mirrors the payouts Overview tab. */
export function PayoutsSkeleton() {
  return (
    <div role="status" aria-label="Loading payouts" className="space-y-10">
      <div className="flex gap-6 border-b border-border pb-3">
        <Skeleton className="h-5 w-20 rounded-md" />
        <Skeleton className="h-5 w-20 rounded-md" />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-[22px] bg-background-muted p-1.5 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="space-y-4 rounded-[16px] bg-card p-6">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-10 w-40 rounded-lg" />
            <Skeleton className="h-3.5 w-56 rounded-md" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-[22px] bg-background-muted p-1.5 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-4 rounded-[16px] bg-card p-5">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-8 w-32 rounded-lg" />
            <Skeleton className="h-3.5 w-28 rounded-md" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Skeleton className="h-80 rounded-[22px]" />
        <Skeleton className="h-80 rounded-[22px]" />
      </div>
    </div>
  );
}
