"use client";

import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { X } from "lucide-react";
import { amenityLabel, PRICE_BOUNDS, propertyTypeLabel } from "./filter-options";
import { isPriceFiltered, type SearchFiltersState } from "./hooks/use-search-filters";

interface ActiveFilterChipsProps {
  filters: SearchFiltersState;
  onChange: (next: Partial<SearchFiltersState>) => void;
  onClearAll: () => void;
  /** Layout/visibility classes for the wrapper (placement differs by breakpoint). */
  className?: string;
}

interface Chip {
  key: string;
  label: string;
  remove: () => void;
}

/**
 * Removable summary of the active panel filters, shown above the results so
 * what is narrowing the list is always visible. Renders nothing when clean.
 */
export function ActiveFilterChips({
  filters,
  onChange,
  onClearAll,
  className,
}: ActiveFilterChipsProps) {
  const chips: Chip[] = [
    ...filters.propertyTypes.map((id) => ({
      key: `type-${id}`,
      label: propertyTypeLabel(id),
      remove: () =>
        onChange({ propertyTypes: filters.propertyTypes.filter((t) => t !== id) }),
    })),
    ...(isPriceFiltered(filters.priceRange)
      ? [
          {
            key: "price",
            label: `${formatCurrency(filters.priceRange[0])} – ${formatCurrency(filters.priceRange[1])}${filters.priceRange[1] >= PRICE_BOUNDS[1] ? "+" : ""}`,
            remove: () => onChange({ priceRange: [PRICE_BOUNDS[0], PRICE_BOUNDS[1]] }),
          },
        ]
      : []),
    ...(filters.rating
      ? [
          {
            key: "rating",
            label: `Rated ${filters.rating.replace(".0", "")}`,
            remove: () => onChange({ rating: "" }),
          },
        ]
      : []),
    ...filters.amenities.map((id) => ({
      key: `amenity-${id}`,
      label: amenityLabel(id),
      remove: () => onChange({ amenities: filters.amenities.filter((a) => a !== id) }),
    })),
  ];

  if (chips.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.remove}
          aria-label={`Remove filter: ${chip.label}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background-muted pr-2 pl-3 text-[13px] font-medium text-foreground transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {chip.label}
          <X className="size-3.5 text-muted-foreground" aria-hidden />
        </button>
      ))}
      {chips.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="h-8 rounded-lg px-2 text-[13px] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
