import { SearchTemplate } from "@/components/search";
import { SearchListingSkeleton } from "@/components/search/search-listing-skeleton";
import { Suspense } from "react";

/**
 * Loading shell that mirrors SearchTemplate's geometry (tinted canvas, 72px
 * header, 288px rail, rounded results sheet; mobile rows) so nothing jumps.
 */
function SearchPageFallback() {
  return (
    <div className="min-h-screen w-full bg-background lg:bg-background-muted" aria-busy>
      <div className="h-16 border-b border-border lg:h-18 lg:border-0" />
      <div className="lg:flex">
        <div className="hidden w-72 shrink-0 lg:block" />
        <main className="min-h-[calc(100vh-4rem)] min-w-0 flex-1 bg-background lg:min-h-[calc(100vh-4.5rem)] lg:rounded-tl-[28px]">
          <div className="h-16 border-b border-border lg:hidden" />
          <div className="h-16 border-b border-border lg:h-27 lg:border-0" />
          <SearchListingSkeleton count={8} />
        </main>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageFallback />}>
      <SearchTemplate />
    </Suspense>
  );
}
