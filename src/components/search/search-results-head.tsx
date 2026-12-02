"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ArrowUpDown, ChevronDown, SlidersHorizontal } from "lucide-react";
import type { SearchFiltersState } from "./hooks/use-search-filters";

type SortBy = SearchFiltersState["sortBy"];

const SORT_LABELS: Record<SortBy, { short: string; long: string }> = {
  price_asc: { short: "Lowest price", long: "Lowest price first" },
  price_desc: { short: "Highest price", long: "Highest price first" },
};

interface SearchResultsHeadProps {
  locationLabel: string;
  totalCount: number;
  isLoading: boolean;
  /** Secondary facts for the desktop subline, e.g. ["2–9 Dec", "2 guests"]. */
  details?: string[];
  sortBy: SortBy;
  onSortChange: (sort: SortBy) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
  /** Desktop only: applied-filter chips shown beside the title, before sort. */
  filtersSlot?: React.ReactNode;
}

/**
 * Results heading.
 * - Below `lg`: compact 64px row (title + count | sort + Filters), as before.
 * - From `lg`: the page heading inside the results sheet — 30px display
 *   title, a muted "26 stays · 2–9 Dec · 1 guest" subline, and a quiet
 *   text-style sort on the right. No rules.
 */
export function SearchResultsHead({
  locationLabel,
  totalCount,
  isLoading,
  details = [],
  sortBy,
  onSortChange,
  activeFilterCount,
  onOpenFilters,
  filtersSlot,
}: SearchResultsHeadProps) {
  const countText = isLoading
    ? "Searching…"
    : `${totalCount.toLocaleString("en-IN")} ${totalCount === 1 ? "stay" : "stays"}`;

  return (
    <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-4 sm:px-6 lg:h-auto lg:items-end lg:border-0 lg:px-8 lg:pt-8 lg:pb-1">
      <div className="flex min-w-0 shrink-0 items-baseline gap-2.5 lg:flex-col lg:items-start lg:gap-1.5">
        <h1 className="truncate font-display text-lg font-medium tracking-[-0.01em] text-foreground sm:text-xl lg:text-[30px] lg:leading-tight lg:tracking-[-0.02em]">
          {locationLabel ? `Stays in ${locationLabel}` : "All stays"}
        </h1>
        {/* Live region: announces result changes as filters apply. */}
        <p aria-live="polite" className="shrink-0 text-sm tabular-nums text-muted-foreground">
          {countText}
          {details.map((d) => (
            <span key={d} className="hidden lg:inline">
              {" · "}
              {d}
            </span>
          ))}
        </p>
      </div>

      {filtersSlot && (
        <div className="hidden min-w-0 flex-1 self-end pb-1 lg:block lg:pl-4">{filtersSlot}</div>
      )}

      <div className="flex shrink-0 items-center gap-2 lg:self-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              aria-label={`Sort: ${SORT_LABELS[sortBy].long}`}
              className="h-10 gap-2 rounded-xl border-border bg-background px-3.5 text-sm font-medium text-foreground hover:border-foreground/25 hover:bg-background lg:border-transparent lg:px-3 lg:shadow-none lg:hover:border-transparent lg:hover:bg-muted"
            >
              <ArrowUpDown className="size-3.5 text-muted-foreground lg:hidden" aria-hidden />
              <span className="hidden sm:inline">
                <span className="hidden text-muted-foreground lg:inline">Sort: </span>
                {SORT_LABELS[sortBy].short}
              </span>
              <ChevronDown className="hidden size-3.5 text-muted-foreground lg:block" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-48 rounded-xl border-border shadow-lg">
            {(Object.keys(SORT_LABELS) as SortBy[]).map((key) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={sortBy === key}
                onCheckedChange={() => onSortChange(key)}
                className="text-sm"
              >
                {SORT_LABELS[key].long}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          type="button"
          onClick={onOpenFilters}
          aria-label={activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : "Filters"}
          className={cn(
            "flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden",
            activeFilterCount > 0
              ? "border-foreground/20 bg-background-muted text-foreground"
              : "border-border bg-background text-foreground hover:border-foreground/25",
          )}
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold tabular-nums text-primary-foreground">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
