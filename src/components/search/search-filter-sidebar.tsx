"use client";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import {
  AMENITY_OPTIONS,
  PRICE_BOUNDS,
  PRICE_STEP,
  PROPERTY_TYPE_OPTIONS,
  RATING_STEPS,
} from "./filter-options";
import {
  countActiveFilters,
  isPriceFiltered,
  type SearchFiltersState,
} from "./hooks/use-search-filters";
import {
  FilterChip,
  FilterSection,
  RatingSegmentedControl,
} from "./search-filter-controls";

interface SearchFilterSidebarProps {
  mobileSidebarOpen: boolean;
  filters: SearchFiltersState;
  onFiltersChange: (filters: SearchFiltersState) => void;
  onClearFilters: () => void;
  /** Mobile drawer: closes the drawer to reveal results. */
  onShowResults?: () => void;
  /** Mobile drawer: live result count shown on its primary button. */
  resultCount?: number;
  /** Mobile drawer: extra controls rendered above the filters (dates, guests). */
  topSlot?: React.ReactNode;
}


export function SearchFilterSidebar({
  mobileSidebarOpen,
  filters,
  onFiltersChange,
  onClearFilters,
  onShowResults,
  resultCount,
  topSlot,
}: SearchFilterSidebarProps) {
  const handleCheckbox = (
    key: "propertyTypes" | "amenities",
    id: string,
    checked: boolean,
  ) => {
    onFiltersChange({
      ...filters,
      [key]: checked
        ? [...filters[key], id]
        : filters[key].filter((i) => i !== id),
    });
  };

  const ratingIndex = RATING_STEPS.indexOf(
    filters.rating as (typeof RATING_STEPS)[number],
  );
  const effectiveRatingIndex = ratingIndex === -1 ? 0 : ratingIndex;

  const activeFilterCount = countActiveFilters(filters);

  return (
    // Rail (desktop): transparent on the tinted canvas, no rules; groups are
    // separated by spacing. Drawer (mobile): white panel.
    <aside
      className={cn(
        "flex h-full w-full flex-col",
        mobileSidebarOpen ? "bg-background" : "bg-transparent lg:w-72",
      )}
    >
      {!mobileSidebarOpen && (
        <div className="flex shrink-0 items-center justify-between px-6 pt-8 pb-1">
          <div className="flex items-center gap-2">
            <h2 className="font-sans text-base font-semibold tracking-normal text-foreground">
              Filters
            </h2>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold tabular-nums text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            disabled={activeFilterCount === 0}
            className="h-8 rounded-lg px-2 text-sm font-medium text-muted-foreground hover:bg-foreground/5 hover:text-foreground disabled:invisible"
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Body: scrolls with a visible thin scrollbar so lower groups are discoverable. */}
      <div className="flex-1 overflow-y-auto px-6 pb-8 [scrollbar-width:thin]">
        {topSlot}
        <FilterSection
          title="Price per night"
          value={
            isPriceFiltered(filters.priceRange)
              ? `${formatCurrency(filters.priceRange[0])} – ${formatCurrency(filters.priceRange[1])}${filters.priceRange[1] >= PRICE_BOUNDS[1] ? "+" : ""}`
              : "Any price"
          }
        >
          <Slider
            value={filters.priceRange}
            onValueChange={(v) =>
              onFiltersChange({
                ...filters,
                priceRange: v as [number, number],
              })
            }
            min={PRICE_BOUNDS[0]}
            max={PRICE_BOUNDS[1]}
            step={PRICE_STEP}
            minStepsBetweenThumbs={1}
            className="w-full py-2"
            aria-label="Price per night"
          />
        </FilterSection>

        <FilterSection title="Property type">
          <div className="flex flex-wrap gap-1.5">
            {PROPERTY_TYPE_OPTIONS.map(({ id, label }) => {
              const active = filters.propertyTypes.includes(id);
              return (
                <FilterChip
                  key={id}
                  active={active}
                  onClick={() => handleCheckbox("propertyTypes", id, !active)}
                >
                  {label}
                </FilterChip>
              );
            })}
          </div>
        </FilterSection>

        <FilterSection title="Amenities">
          <div className="flex flex-wrap gap-1.5">
            {AMENITY_OPTIONS.map(({ id, label, icon }) => {
              const active = filters.amenities.includes(id);
              return (
                <FilterChip
                  key={id}
                  active={active}
                  icon={icon}
                  onClick={() => handleCheckbox("amenities", id, !active)}
                >
                  {label}
                </FilterChip>
              );
            })}
          </div>
        </FilterSection>

        <FilterSection title="Guest rating">
          <RatingSegmentedControl
            steps={RATING_STEPS}
            activeIndex={effectiveRatingIndex}
            onSelect={(i) =>
              onFiltersChange({
                ...filters,
                rating: i === 0 ? "" : RATING_STEPS[i],
              })
            }
          />
          {filters.rating && (
            <p className="mt-2.5 text-sm text-muted-foreground">
              Rated {filters.rating.replace("+", "")} and above
            </p>
          )}
        </FilterSection>
      </div>

      {/* Mobile drawer footer. Desktop needs none: results update live. */}
      {mobileSidebarOpen && (
        <div className="flex shrink-0 gap-3 border-t border-border px-6 py-4">
          <Button
            variant="ghost"
            onClick={onClearFilters}
            disabled={activeFilterCount === 0}
            className="h-11 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:text-foreground disabled:opacity-40"
          >
            Clear all
          </Button>
          <Button
            onClick={onShowResults}
            className="h-11 flex-1 rounded-xl text-sm font-semibold"
          >
            {resultCount == null
              ? "Show stays"
              : `Show ${resultCount.toLocaleString("en-IN")} ${resultCount === 1 ? "stay" : "stays"}`}
          </Button>
        </div>
      )}
    </aside>
  );
}
