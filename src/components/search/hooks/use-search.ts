"use client";

import { getPropertyUseCase } from "@/domain/di";
import type { PropertyEntity, PropertySearchParams } from "@/domain/entities";
import { format } from "date-fns";
import { useCallback, useMemo, useRef, useState } from "react";
import { PRICE_BOUNDS } from "../filter-options";
import type { SearchFiltersState } from "./use-search-filters";

export interface SearchState {
  properties: PropertyEntity[];
  totalCount: number;
  isLoading: boolean;
  error: string | null;
  fetchProperties: () => Promise<void>;
  setProperties: (properties: PropertyEntity[]) => void;
  setTotalCount: (totalCount: number) => void;
}

const [DEFAULT_PRICE_MIN, DEFAULT_PRICE_MAX] = PRICE_BOUNDS;

/** Plain-language message for a failed search; never surfaces raw errors. */
function searchErrorMessage(): string {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "You appear to be offline. Check your connection and try again.";
  }
  return "We couldn't load stays right now. Please try again.";
}

function mapFiltersToParams(filters: SearchFiltersState): PropertySearchParams {
  const guestsTotal =
    filters.guests.adults + filters.guests.children + filters.guests.infants;

  let sortBy: PropertySearchParams["sortBy"];
  let sortOrder: PropertySearchParams["sortOrder"];
  if (filters.sortBy === "price_desc") {
    sortBy = "price";
    sortOrder = "desc";
  } else {
    sortBy = "price";
    sortOrder = "asc";
  }

  const hasCoords = filters.latitude != null && filters.longitude != null;

  return {
    location: filters.locationQuery.trim() || undefined,
    // When a geocoded place is selected, search by radius around its
    // coordinates instead of an exact location string match.
    latitude: hasCoords ? (filters.latitude ?? undefined) : undefined,
    longitude: hasCoords ? (filters.longitude ?? undefined) : undefined,
    radius: hasCoords ? 50 : undefined,
    checkIn: filters.dateRange?.from
      ? format(filters.dateRange.from, "yyyy-MM-dd")
      : undefined,
    checkOut: filters.dateRange?.to
      ? format(filters.dateRange.to, "yyyy-MM-dd")
      : undefined,
    guests: guestsTotal > 0 ? guestsTotal : undefined,
    minPrice:
      filters.priceRange[0] > DEFAULT_PRICE_MIN
        ? filters.priceRange[0]
        : undefined,
    maxPrice:
      filters.priceRange[1] < DEFAULT_PRICE_MAX
        ? filters.priceRange[1]
        : undefined,
    propertyType:
      filters.propertyTypes.length > 0
        ? filters.propertyTypes.map((t) => t.toLowerCase())
        : undefined,
    amenities: filters.amenities.length > 0 ? filters.amenities : undefined,
    minBeds: filters.bedrooms > 0 ? filters.bedrooms : undefined,
    minBathrooms: filters.bathrooms > 0 ? filters.bathrooms : undefined,
    page: 1,
    limit: 24,
    sortBy,
    sortOrder,
  };
}

export function useSearch(filters: SearchFiltersState): SearchState {
  const [properties, setProperties] = useState<PropertyEntity[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  // Starts true: the first search is scheduled after mount, and an idle
  // initial state would briefly render "0 stays" / the empty state.
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const propertyUseCase = useMemo(() => getPropertyUseCase(), []);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  /** Increments per request so a slow, older response can't overwrite a newer one. */
  const requestIdRef = useRef(0);

  const fetchProperties = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const { results, total } = await propertyUseCase.searchProperties(
        mapFiltersToParams(filtersRef.current),
      );
      if (requestId !== requestIdRef.current) return;
      setProperties(results);
      setTotalCount(total);
    } catch {
      if (requestId !== requestIdRef.current) return;
      setError(searchErrorMessage());
      setProperties([]);
      setTotalCount(0);
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  }, [propertyUseCase]);

  return {
    properties,
    totalCount,
    isLoading,
    error,
    fetchProperties,
    setProperties,
    setTotalCount,
  };
}
