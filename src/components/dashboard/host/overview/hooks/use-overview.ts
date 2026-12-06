"use client";

import { getBookingUseCase } from "@/domain/di";
import type { HostBookingSummary, HostListingSummary } from "@/domain/entities";
import { useEffect, useMemo, useState } from "react";
import { fetchHostListings } from "../../listings/utils/fetch-host-listings";
import {
  bookingsIn,
  listingCounts,
  occupancy,
  overallRating,
  totalsFor,
  upcomingEvents,
} from "../utils/overview-metrics";
import {
  DEFAULT_PERIOD,
  type OverviewPeriod,
  periodRange,
  previousRange,
} from "../utils/overview-period";

/** The API caps `limit` at 100. */
const BOOKINGS_LIMIT = 100;

interface OverviewData {
  bookings: HostBookingSummary[];
  listings: HostListingSummary[];
}

/**
 * Loads the host's bookings and listings once, then derives everything the
 * overview shows for the chosen period: earnings, nights and occupancy (with
 * the previous period for comparison), the stays in the period, what's coming
 * up this week, and what needs the host's attention. Nothing is invented: a
 * figure that can't be measured comes back as `null`.
 */
export function useOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [period, setPeriod] = useState<OverviewPeriod>(DEFAULT_PERIOD);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getBookingUseCase()
        .getHostBookings({ limit: BOOKINGS_LIMIT })
        .then((r) => r.bookings as HostBookingSummary[]),
      fetchHostListings(),
    ])
      .then(([bookings, listings]) => {
        if (cancelled) return;
        setData({ bookings, listings });
        setError(false);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const view = useMemo(() => {
    if (!data) return null;
    const { bookings, listings } = data;
    const range = periodRange(period);
    const before = range ? previousRange(period, range) : null;
    const counts = listingCounts(listings);
    const current = totalsFor(bookings, range);

    return {
      currency: listings[0]?.currency ?? bookings[0]?.currency ?? "INR",
      counts,
      totalListings: listings.length,
      current,
      previous: before ? totalsFor(bookings, before) : null,
      occupancy: occupancy(current.nights, counts.live, range),
      rating: overallRating(listings),
      stays: bookingsIn(bookings, range),
      upcoming: upcomingEvents(bookings),
      pendingRequests: bookings.filter((b) => b.status === "pending").length,
      hasBookings: bookings.length > 0,
    };
  }, [data, period]);

  return {
    view,
    loading: !data && !error,
    error,
    period,
    setPeriod,
    retry: () => {
      setError(false);
      setData(null);
      setAttempt((n) => n + 1);
    },
  };
}

export type OverviewViewModel = NonNullable<ReturnType<typeof useOverview>["view"]>;
