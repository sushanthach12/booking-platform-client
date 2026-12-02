"use client";

import { addDays, format } from "date-fns";
import { useCallback, useState } from "react";
import type { DateRange } from "react-day-picker";
import { PRICE_BOUNDS, RATING_STEPS } from "../filter-options";

/** Initial filter values, parsed from the URL by the search template. */
interface UseSearchFiltersParams {
  category?: string;
  /** Property types from `?type=` (comma-separated), e.g. "villa,house". */
  propertyType?: string;
  /** Destination from `?location=`. */
  location?: string;
  /** Latitude of the searched place from `?lat=`. */
  latitude?: number;
  /** Longitude of the searched place from `?lng=`. */
  longitude?: number;
  /** Check-in date (`yyyy-MM-dd`) from `?checkIn=`. */
  checkIn?: string;
  /** Check-out date (`yyyy-MM-dd`) from `?checkOut=`. */
  checkOut?: string;
  /** Total guest count from `?guests=`. */
  guests?: number;
  /** Amenity ids from `?amenities=` (comma-separated). */
  amenities?: string;
  /** Price bounds from `?minPrice=` / `?maxPrice=`. */
  minPrice?: number;
  maxPrice?: number;
  /** Minimum rating step from `?rating=`, e.g. "4.0+". */
  rating?: string;
  /** Sort from `?sort=`. */
  sort?: string;
}

export interface GuestCount {
  adults: number;
  children: number;
  infants: number;
}

export interface SearchFiltersState {
  /** Location/destination query ("Where are you going?"). */
  locationQuery: string;
  /** Latitude of the selected place; enables radius search instead of text match. */
  latitude: number | null;
  /** Longitude of the selected place; enables radius search instead of text match. */
  longitude: number | null;
  categoryQuery: string;
  guests: GuestCount;
  priceRange: [number, number];
  propertyTypes: string[];
  amenities: string[];
  rating: string;
  sortBy: "price_asc" | "price_desc";
  bedrooms: number;
  bathrooms: number;
  dateRange: DateRange | undefined;
}

const defaultGuests: GuestCount = { adults: 1, children: 0, infants: 0 };

const defaultFilters: Omit<SearchFiltersState, "dateRange"> = {
  locationQuery: "",
  latitude: null,
  longitude: null,
  categoryQuery: "",
  guests: defaultGuests,
  priceRange: [PRICE_BOUNDS[0], PRICE_BOUNDS[1]],
  propertyTypes: [],
  amenities: [],
  rating: "",
  sortBy: "price_asc",
  bedrooms: 0,
  bathrooms: 0,
};

/** True when the price slider is narrowed from its full bounds. */
export const isPriceFiltered = (range: [number, number]) =>
  range[0] > PRICE_BOUNDS[0] || range[1] < PRICE_BOUNDS[1];

/**
 * Number of active panel filters (price, types, amenities, rating, rooms).
 * Location, dates, guests and sort are search inputs, not filters.
 */
export function countActiveFilters(f: SearchFiltersState): number {
  return (
    f.propertyTypes.length +
    f.amenities.length +
    (f.rating ? 1 : 0) +
    (isPriceFiltered(f.priceRange) ? 1 : 0) +
    (f.bedrooms > 0 ? 1 : 0) +
    (f.bathrooms > 0 ? 1 : 0)
  );
}

const totalGuests = (g: GuestCount) => g.adults + g.children + g.infants;

/**
 * Serialises filters to URL params so a search survives refresh and can be
 * shared. Defaults are omitted to keep URLs short.
 */
export function filtersToSearchParams(f: SearchFiltersState): URLSearchParams {
  const p = new URLSearchParams();
  const location = f.locationQuery.trim();
  if (location) p.set("location", location);
  if (f.latitude != null && f.longitude != null) {
    p.set("lat", f.latitude.toFixed(5));
    p.set("lng", f.longitude.toFixed(5));
  }
  if (f.dateRange?.from) p.set("checkIn", format(f.dateRange.from, "yyyy-MM-dd"));
  if (f.dateRange?.to) p.set("checkOut", format(f.dateRange.to, "yyyy-MM-dd"));
  if (totalGuests(f.guests) > 1) p.set("guests", String(totalGuests(f.guests)));
  if (f.propertyTypes.length) p.set("type", f.propertyTypes.join(","));
  if (f.amenities.length) p.set("amenities", f.amenities.join(","));
  if (f.priceRange[0] > PRICE_BOUNDS[0]) p.set("minPrice", String(f.priceRange[0]));
  if (f.priceRange[1] < PRICE_BOUNDS[1]) p.set("maxPrice", String(f.priceRange[1]));
  if (f.rating) p.set("rating", f.rating);
  if (f.sortBy !== defaultFilters.sortBy) p.set("sort", f.sortBy);
  if (f.categoryQuery) p.set("category", f.categoryQuery);
  return p;
}

/**
 * Secondary facts for the results heading: ["2–9 Dec", "2 guests"].
 * Day-first with an en dash (Indian convention); infants don't count.
 */
export function searchSummaryDetails(f: SearchFiltersState): string[] {
  const parts: string[] = [];
  const { from, to } = f.dateRange ?? {};
  if (from && to) {
    parts.push(
      from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear()
        ? `${format(from, "d")}–${format(to, "d MMM")}`
        : `${format(from, "d MMM")} – ${format(to, "d MMM")}`,
    );
  }
  const guests = f.guests.adults + f.guests.children;
  parts.push(`${guests} ${guests === 1 ? "guest" : "guests"}`);
  return parts;
}

function getDefaultDateRange(): DateRange {
  const from = new Date();
  return { from, to: addDays(from, 7) };
}

/** Parse a `yyyy-MM-dd` param into a local Date, or null if absent/invalid. */
function parseDateParam(value?: string): Date | null {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getInitialDateRange(checkIn?: string, checkOut?: string): DateRange {
  const from = parseDateParam(checkIn);
  const to = parseDateParam(checkOut);
  if (!from && !to) return getDefaultDateRange();
  return { from: from ?? undefined, to: to ?? undefined };
}

/** Distribute a total guest count into adults, keeping it >= 1 adult. */
function getInitialGuests(total?: number): GuestCount {
  if (!total || total < 1) return defaultGuests;
  return { adults: Math.min(total, 16), children: 0, infants: 0 };
}

const splitList = (value?: string) =>
  (value ?? "")
    .split(",")
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);

/** Clamp a parsed price param into the slider bounds, or fall back. */
function clampPrice(value: number | undefined, fallback: number): number {
  if (value == null || !Number.isFinite(value)) return fallback;
  return Math.min(PRICE_BOUNDS[1], Math.max(PRICE_BOUNDS[0], value));
}

export function useSearchFilters(data: UseSearchFiltersParams) {
  const [filters, setFilters] = useState<SearchFiltersState>(() => {
    const min = clampPrice(data.minPrice, PRICE_BOUNDS[0]);
    const max = clampPrice(data.maxPrice, PRICE_BOUNDS[1]);
    const rating = (RATING_STEPS as readonly string[]).includes(data.rating ?? "")
      ? (data.rating as string)
      : "";
    return {
      ...defaultFilters,
      dateRange: getInitialDateRange(data.checkIn, data.checkOut),
      categoryQuery: data.category || "",
      propertyTypes: splitList(data.propertyType),
      amenities: splitList(data.amenities),
      priceRange: min <= max ? [min, max] : [max, min],
      rating: rating === "Any" ? "" : rating,
      sortBy: data.sort === "price_desc" ? "price_desc" : "price_asc",
      locationQuery: data.location || "",
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      guests: getInitialGuests(data.guests),
    };
  });

  const updateFilters = useCallback((next: Partial<SearchFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  }, []);

  /** Resets the filter panel only; keeps where, when, who and sort. */
  const clearFilters = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      priceRange: [PRICE_BOUNDS[0], PRICE_BOUNDS[1]],
      propertyTypes: [],
      amenities: [],
      rating: "",
      bedrooms: 0,
      bathrooms: 0,
    }));
  }, []);

  return { filters, updateFilters, clearFilters };
}
