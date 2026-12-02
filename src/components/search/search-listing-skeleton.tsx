import { cn } from "@/lib/utils";

function SkeletonBox({ className }: { className?: string }) {
  return <div className={cn("bg-muted animate-pulse rounded-xl", className)} />;
}

/**
 * Mirrors PropertyListingCard (compactOnMobile) so the grid doesn't shift on
 * load: a row with the photo on the right below `sm`, a stacked card above.
 */
function PropertyCardSkeleton() {
  return (
    <div className="flex flex-row-reverse rounded-[22px] bg-background-muted p-1.5 sm:flex-col">
      {/* Image */}
      <SkeletonBox className="aspect-square w-28 shrink-0 rounded-[16px] sm:aspect-4/3 sm:w-auto" />
      <div className="flex min-w-0 flex-1 flex-col px-2.5 py-1.5 sm:block sm:pt-3 sm:pb-2">
        {/* Location + rating row */}
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <SkeletonBox className="h-4 w-2/3 rounded-md" />
          <SkeletonBox className="h-4 w-10 rounded-md" />
        </div>
        {/* Title */}
        <SkeletonBox className="mb-2 h-4 w-4/5 rounded-md" />
        {/* Price */}
        <SkeletonBox className="mt-auto h-4 w-1/3 rounded-md sm:mt-0" />
      </div>
    </div>
  );
}

interface SearchListingSkeletonProps {
  count?: number;
}

export function SearchListingSkeleton({
  count = 10,
}: SearchListingSkeletonProps) {
  return (
    <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-6 md:grid-cols-3 lg:px-8 lg:pt-6 lg:pb-10 xl:grid-cols-4 xl:gap-x-5 xl:gap-y-6 3xl:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => (
        <PropertyCardSkeleton key={i} />
      ))}
    </div>
  );
}
