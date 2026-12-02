"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ArrowUpDown, SlidersHorizontal } from "lucide-react";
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
  sortBy: SortBy;
  onSortChange: (sort: SortBy) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
}

/**
 * 64px row above the results: page title + live result count on the left,
 * sort (and the mobile Filters button) on the right. Matches the sidebar's
 * "Filters" row height so their bottom rules meet.
 */
export function SearchResultsHead({
  locationLabel,
  totalCount,
  isLoading,
  sortBy,
  onSortChange,
  activeFilterCount,
  onOpenFilters,
}: SearchResultsHeadProps) {
  const countText = isLoading
    ? "Searching…"
    : `${totalCount.toLocaleString("en-IN")} ${totalCount === 1 ? "stay" : "stays"}`;

  return (
    <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-4 sm:px-6">
      <div className="flex min-w-0 items-baseline gap-2.5">
        <h1 className="truncate font-display text-lg font-medium tracking-[-0.01em] text-foreground sm:text-xl">
          {locationLabel ? `Stays in ${locationLabel}` : "All stays"}
        </h1>
        {/* Announces result changes to screen readers as filters apply live. */}
        <p
          aria-live="polite"
          className="shrink-0 text-sm tabular-nums text-muted-foreground"
        >
          {countText}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              aria-label={`Sort: ${SORT_LABELS[sortBy].long}`}
              className="h-10 gap-2 rounded-xl border-border bg-background px-3.5 text-sm font-medium text-foreground hover:border-foreground/25 hover:bg-background"
            >
              <ArrowUpDown className="size-3.5 text-muted-foreground" aria-hidden />
              <span className="hidden sm:inline">{SORT_LABELS[sortBy].short}</span>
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
          aria-label={
            activeFilterCount > 0
              ? `Filters, ${activeFilterCount} active`
              : "Filters"
          }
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
