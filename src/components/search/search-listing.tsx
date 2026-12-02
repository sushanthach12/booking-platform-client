"use client";

import { PropertyListingCard } from "@/components/property/property-listing-card";
import { Button } from "@/components/ui/button";
import type { PropertyEntity } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { SearchX, WifiOff } from "lucide-react";
import { SearchListingSkeleton } from "./search-listing-skeleton";

/** Cards in the first row at the widest (5-column) layout load eagerly for LCP. */
const FIRST_ROW_COUNT = 5;

interface SearchListingProps {
  properties: PropertyEntity[];
  /** Optional query string (e.g. checkIn & checkOut) for property links */
  queryString?: string;
  isLoading?: boolean;
  error?: string | null;
  /** Retries the last search (error state). */
  onRetry?: () => void;
  /** Shown in the empty state when panel filters are narrowing results. */
  onClearFilters?: () => void;
  hasActiveFilters?: boolean;
}

/** Centered message used for the error and empty states. */
function ListingMessage({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: typeof SearchX;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center px-6 py-16 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-background-muted text-muted-foreground">
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="font-display text-lg font-medium text-foreground">{title}</p>
      <p className="mt-1 max-w-sm text-pretty text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SearchListing({
  properties,
  queryString,
  isLoading,
  error,
  onRetry,
  onClearFilters,
  hasActiveFilters,
}: SearchListingProps) {
  // First load: skeleton. Later refreshes keep the current results visible
  // (dimmed) so live filtering doesn't flash the whole grid.
  if (isLoading && properties.length === 0) {
    return <SearchListingSkeleton />;
  }

  if (error) {
    return (
      <ListingMessage
        icon={WifiOff}
        title="Couldn't load stays"
        body={error}
        action={
          onRetry && (
            <Button onClick={onRetry} className="h-10 rounded-xl px-5">
              Try again
            </Button>
          )
        }
      />
    );
  }

  if (properties.length === 0) {
    return (
      <ListingMessage
        icon={SearchX}
        title="No stays match this search"
        body={
          hasActiveFilters
            ? "Try removing a filter, or widen the price range."
            : "Try different dates, another place, or fewer guests."
        }
        action={
          hasActiveFilters &&
          onClearFilters && (
            <Button variant="outline" onClick={onClearFilters} className="h-10 rounded-xl px-5">
              Clear filters
            </Button>
          )
        }
      />
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-3 p-4 transition-opacity sm:grid-cols-2 sm:gap-4 sm:p-6 md:grid-cols-3 lg:px-8 lg:pt-6 lg:pb-10 xl:grid-cols-4 xl:gap-x-5 xl:gap-y-6 3xl:grid-cols-5",
        isLoading && "pointer-events-none opacity-60",
      )}
      role="list"
      aria-busy={isLoading}
    >
      {properties.map((property, index) => (
        <div key={property.id} role="listitem">
          <PropertyListingCard
            property={property}
            queryString={queryString}
            eager={index < FIRST_ROW_COUNT}
            compactOnMobile
          />
        </div>
      ))}
    </div>
  );
}
