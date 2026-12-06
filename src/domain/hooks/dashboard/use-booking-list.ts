"use client";

import { API_CONSTANTS, apiUrl } from "@/domain/constants/api.constant";
import type { GuestBooking } from "@/domain/entities";
import { apiFetch } from "@/domain/http";
import { useCallback, useEffect, useState } from "react";

export type BookingListTab = "upcoming" | "past";

export interface BookingsSummary {
  upcomingCount: number;
  pastCount: number;
  totalSpent: number;
  currency: string;
  uniqueLocations: number;
}

export interface BookingsPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  length: number;
}

export const BOOKINGS_PAGE_SIZES = [12, 24, 48];

function mapRawToGuestBooking(raw: Record<string, unknown>): GuestBooking {
  return {
    id: String(raw.id ?? ""),
    propertyId: String(raw.propertyId ?? ""),
    propertyName: String(raw.propertyTitle ?? raw.propertyName ?? "Untitled stay"),
    location: String(raw.locationLabel ?? raw.location ?? ""),
    checkIn: String(raw.checkInDate ?? raw.checkIn ?? ""),
    checkOut: String(raw.checkOutDate ?? raw.checkOut ?? ""),
    guests: typeof raw.guestCount === "number" ? raw.guestCount : 1,
    totalAmount:
      typeof raw.totalPrice === "number"
        ? raw.totalPrice
        : typeof raw.totalAmount === "number"
          ? raw.totalAmount
          : 0,
    currency: String(raw.currency ?? "INR"),
    status: (raw.status as GuestBooking["status"]) ?? "pending",
    // Empty string lets PropertyThumb render its "no photo" fallback.
    coverImage: typeof raw.propertyImage === "string" ? raw.propertyImage : "",
    reviewLeft: typeof raw.reviewLeft === "boolean" ? raw.reviewLeft : undefined,
  };
}

async function fetchBookings(tab: BookingListTab, page: number, limit: number) {
  const params = new URLSearchParams({ tab, page: String(page), limit: String(limit) });
  const res = await apiFetch(`${apiUrl(API_CONSTANTS.ENDPOINTS.BOOKINGS.ROOT)}?${params}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("We couldn't load your bookings.");

  const json = (await res.json()) as {
    data?: { bookings?: unknown[]; pagination?: BookingsPagination };
  };
  return {
    bookings: (json.data?.bookings ?? []).map((r) =>
      mapRawToGuestBooking(typeof r === "object" && r ? (r as Record<string, unknown>) : {}),
    ),
    pagination: json.data?.pagination ?? null,
  };
}

async function fetchSummary(): Promise<BookingsSummary | null> {
  try {
    const res = await apiFetch(apiUrl(API_CONSTANTS.ENDPOINTS.BOOKINGS.SUMMARY), {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: BookingsSummary };
    return json.data ?? null;
  } catch {
    return null;
  }
}

/**
 * Paginated guest bookings for the dashboard, split into upcoming and past,
 * plus the all-time summary shown in the page header.
 */
export function useBookingList() {
  const [tab, setTab] = useState<BookingListTab>("upcoming");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(BOOKINGS_PAGE_SIZES[0]);
  const [bookings, setBookings] = useState<GuestBooking[]>([]);
  const [pagination, setPagination] = useState<BookingsPagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<BookingsSummary | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetchSummary().then((s) => active && setSummary(s));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchBookings(tab, page, limit)
      .then((data) => {
        if (!active) return;
        setBookings(data.bookings);
        setPagination(data.pagination);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setBookings([]);
        setPagination(null);
        setError(err instanceof Error ? err.message : "We couldn't load your bookings.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [tab, page, limit, reloadKey]);

  const changeTab = useCallback((next: BookingListTab) => {
    setLoading(true);
    setTab(next);
    setPage(1);
  }, []);

  const changePage = useCallback((next: number) => {
    setLoading(true);
    setPage(next);
  }, []);

  const changeLimit = useCallback((next: number) => {
    setLoading(true);
    setLimit(next);
    setPage(1);
  }, []);

  const reload = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  return {
    tab,
    page,
    limit,
    bookings,
    pagination,
    loading,
    error,
    summary,
    changeTab,
    changePage,
    changeLimit,
    reload,
  };
}
