"use client";

import { LocationSearchInput } from "@/components/search/location-search-input";
import { buildPropertyLinkQueryString } from "@/lib/utils/booking-params";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  SearchFilterSidebar,
  SearchHeader,
  SearchListing,
  useSearch,
  useSearchFilters,
} from "..";
import { ActiveFilterChips } from "../active-filter-chips";
import {
  countActiveFilters,
  filtersToSearchParams,
  searchSummaryDetails,
  type SearchFiltersState,
} from "../hooks/use-search-filters";
import { DrawerWhenWho, MobileFilterDrawer } from "../mobile-filter-drawer";
import { SearchBar } from "../search-bar";
import { SearchResultsHead } from "../search-results-head";

/** Delay after the last filter change before searching (keeps slider drags cheap). */
const SEARCH_DEBOUNCE_MS = 250;

const numParam = (value: string | null) => {
  const n = Number(value);
  return value != null && value !== "" && Number.isFinite(n) ? n : undefined;
};

export const SearchTemplate = () => {
  const params = useSearchParams();
  const pathname = usePathname();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const lat = numParam(params.get("lat"));
  const lng = numParam(params.get("lng"));
  const hasGeo = lat != null && lng != null;

  const { filters, updateFilters, clearFilters } = useSearchFilters({
    category: params.get("category") ?? "",
    propertyType: params.get("type") ?? "",
    location: params.get("location") ?? "",
    latitude: hasGeo ? lat : undefined,
    longitude: hasGeo ? lng : undefined,
    checkIn: params.get("checkIn") ?? undefined,
    checkOut: params.get("checkOut") ?? undefined,
    guests: numParam(params.get("guests")),
    amenities: params.get("amenities") ?? "",
    minPrice: numParam(params.get("minPrice")),
    maxPrice: numParam(params.get("maxPrice")),
    rating: params.get("rating") ?? "",
    sort: params.get("sort") ?? "",
  });

  const { properties, totalCount, isLoading, error, fetchProperties } =
    useSearch(filters);

  // Typing in "Where" shouldn't search per keystroke: location only counts
  // once a place is picked or cleared (bumps this version).
  const [locationVersion, setLocationVersion] = useState(0);
  const searchKey = useMemo(
    () => JSON.stringify({ ...filters, locationQuery: undefined, locationVersion }),
    [filters, locationVersion],
  );

  // Live search + URL sync. Runs immediately on mount, debounced afterwards.
  // Latest filters for the debounced URL write (updated before the effect below runs).
  const filtersRef = useRef(filters);
  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);
  const isFirstRun = useRef(true);
  useEffect(() => {
    const delay = isFirstRun.current ? 0 : SEARCH_DEBOUNCE_MS;
    isFirstRun.current = false;
    const timer = setTimeout(() => {
      void fetchProperties();
      // Shallow URL update: Next syncs useSearchParams with history.replaceState
      // without a server round-trip (router.replace would refetch the page).
      const query = filtersToSearchParams(filtersRef.current).toString();
      window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
    }, delay);
    return () => clearTimeout(timer);
  }, [searchKey, fetchProperties, pathname]);

  const handleFiltersChange = useCallback(
    (next: SearchFiltersState) => updateFilters(next),
    [updateFilters],
  );

  // Manual typing invalidates a geocoded point; text match applies once committed.
  const handleLocationChange = useCallback(
    (value: string) => updateFilters({ locationQuery: value, latitude: null, longitude: null }),
    [updateFilters],
  );

  const handleLocationSelect = useCallback(
    (value: string, coords?: { lat: number; lng: number }) => {
      updateFilters({
        locationQuery: value,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
      });
      setLocationVersion((v) => v + 1);
    },
    [updateFilters],
  );

  const handleLocationClear = useCallback(() => {
    updateFilters({ locationQuery: "", latitude: null, longitude: null });
    setLocationVersion((v) => v + 1);
  }, [updateFilters]);

  const closeMobileFilters = useCallback(() => setMobileFiltersOpen(false), []);

  const activeFilterCount = countActiveFilters(filters);
  const locationLabel = filters.locationQuery.trim();

  const propertyLinkQueryString = useMemo(() => {
    const range = filters.dateRange;
    if (!range?.from || !range?.to) return undefined;
    return buildPropertyLinkQueryString({ from: range.from, to: range.to });
  }, [filters.dateRange]);

  const headDetails = useMemo(() => searchSummaryDetails(filters), [filters]);

  return (
    // Desktop: an app shell. One tinted canvas (header + filter rail) holds a
    // fixed, raised white sheet; only the sheet's contents scroll, so its
    // rounded corner stays put. Mobile: normal page scroll.
    <div className="min-h-screen w-full bg-background lg:flex lg:h-screen lg:flex-col lg:overflow-hidden lg:bg-background-muted">
      <SearchHeader>
        <SearchBar
          location={filters.locationQuery}
          onLocationChange={handleLocationChange}
          onLocationSelect={handleLocationSelect}
          onLocationClear={handleLocationClear}
          dateRange={filters.dateRange}
          onDateRangeChange={(dateRange) => updateFilters({ dateRange })}
          guests={filters.guests}
          onGuestsChange={(guests) => updateFilters({ guests })}
        />
      </SearchHeader>

      <div className="lg:flex lg:min-h-0 lg:flex-1">
        {/* Filter rail (desktop) */}
        <div className="hidden w-72 shrink-0 lg:block lg:h-full">
          <SearchFilterSidebar
            mobileSidebarOpen={false}
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onClearFilters={clearFilters}
          />
        </div>

        {/* Mobile / tablet filters, incl. dates and guests (no room in the toolbar) */}
        <MobileFilterDrawer open={mobileFiltersOpen} onClose={closeMobileFilters}>
          <SearchFilterSidebar
            mobileSidebarOpen
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onClearFilters={clearFilters}
            onShowResults={closeMobileFilters}
            resultCount={isLoading ? undefined : totalCount}
            topSlot={
              <DrawerWhenWho
                dateRange={filters.dateRange}
                onDateRangeChange={(dateRange) => updateFilters({ dateRange })}
                guests={filters.guests}
                onGuestsChange={(guests) => updateFilters({ guests })}
              />
            }
          />
        </MobileFilterDrawer>

        {/* Results sheet. 28px top-left corner + soft left shadow read as a raised page. */}
        <main className="min-h-[calc(100vh-4rem)] min-w-0 flex-1 bg-background lg:h-full lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:rounded-tl-[28px] lg:shadow-[0_0_0_1px_rgba(42,59,46,0.05),-12px_0_32px_-20px_rgba(42,59,46,0.25)] lg:[scrollbar-width:thin]">
          {/* Below lg the header has no room for the search bar */}
          <div className="flex h-16 items-center border-b border-border px-4 sm:px-6 lg:hidden">
            <LocationSearchInput
              value={filters.locationQuery}
              onChange={handleLocationChange}
              onSelect={handleLocationSelect}
              onClear={handleLocationClear}
              className="min-w-0 flex-1"
              inputClassName="h-10 rounded-xl"
            />
          </div>

          <SearchResultsHead
            locationLabel={locationLabel}
            totalCount={totalCount}
            isLoading={isLoading}
            details={headDetails}
            sortBy={filters.sortBy}
            onSortChange={(sortBy) => updateFilters({ sortBy })}
            activeFilterCount={activeFilterCount}
            onOpenFilters={() => setMobileFiltersOpen(true)}
            filtersSlot={
              <ActiveFilterChips
                filters={filters}
                onChange={updateFilters}
                onClearAll={clearFilters}
              />
            }
          />

          {/* Below lg the chips get their own row under the heading */}
          <ActiveFilterChips
            filters={filters}
            onChange={updateFilters}
            onClearAll={clearFilters}
            className="px-4 pt-4 sm:px-6 lg:hidden"
          />
          <SearchListing
            properties={properties}
            queryString={propertyLinkQueryString}
            isLoading={isLoading}
            error={error}
            onRetry={() => void fetchProperties()}
            onClearFilters={clearFilters}
            hasActiveFilters={activeFilterCount > 0}
          />
        </main>
      </div>
    </div>
  );
};

export default SearchTemplate;
