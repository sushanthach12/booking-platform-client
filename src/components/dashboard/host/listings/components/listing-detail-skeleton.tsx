import { Skeleton } from "@/components/ui/skeleton";

const BLOCK = "bg-foreground/[0.07]";

/** Placeholder with the listing page's shape, so nothing jumps when it loads. */
export function ListingDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading listing">
      <Skeleton className={`h-6 w-16 rounded-full ${BLOCK}`} />
      <Skeleton className={`mt-3 h-9 w-2/3 max-w-md rounded-lg ${BLOCK}`} />
      <Skeleton className={`mt-2.5 h-4 w-48 rounded ${BLOCK}`} />
      <div className="mt-6 rounded-[22px] bg-background-muted p-1.5">
        <Skeleton className={`aspect-16/10 rounded-[16px] md:aspect-auto md:h-[clamp(260px,30vw,420px)] ${BLOCK}`} />
      </div>
      <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className={`h-3 w-20 rounded ${BLOCK}`} />
            <Skeleton className={`h-5 w-24 rounded ${BLOCK}`} />
          </div>
        ))}
      </div>
      <Skeleton className={`mt-10 h-6 w-72 rounded ${BLOCK}`} />
    </div>
  );
}
