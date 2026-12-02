import { SearchTemplate } from "@/components/search";
import { SearchListingSkeleton } from "@/components/search/search-listing-skeleton";
import { Suspense } from "react";

/**
 * Loading shell that mirrors SearchTemplate's real geometry (64px header and
 * toolbar rows, 288px sidebar, framed card grid) so nothing jumps on hydrate.
 */
function SearchPageFallback() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background" aria-busy>
      <div className="h-16 shrink-0 border-b border-border" />
      <main className="flex flex-1">
        <div className="hidden w-72 shrink-0 border-r border-border lg:block">
          <div className="h-16 border-b border-border" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="h-16 border-b border-border" />
          <SearchListingSkeleton count={8} />
        </div>
      </main>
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
