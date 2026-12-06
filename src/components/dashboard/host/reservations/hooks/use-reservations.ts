"use client";

import { getBookingUseCase } from "@/domain/di";
import type { HostBookingDecision, HostBookingSummary } from "@/domain/entities";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  queryFor,
  RESERVATION_TABS,
  type ReservationDates,
  type ReservationTab,
} from "../utils/reservation-filters";

export const RESERVATIONS_PAGE_SIZE = 20;

export type ReservationCounts = Record<ReservationTab, number>;

const EMPTY_COUNTS: ReservationCounts = { upcoming: 0, requests: 0, completed: 0, cancelled: 0, all: 0 };

const DONE_MESSAGE: Record<HostBookingDecision, string> = {
  accepted: "Booking accepted. The guest has been told.",
  declined: "Request declined.",
  cancelled: "Reservation cancelled. The guest has been told.",
};

async function countFor(tab: ReservationTab, dates: ReservationDates): Promise<number> {
  const { total } = await getBookingUseCase().getHostBookings({ ...queryFor(tab, dates), page: 1, limit: 1 });
  return total;
}

/**
 * Host reservations: one server-filtered, paginated list per tab, tab counts
 * for the same date filter, and accept / decline / cancel with feedback.
 */
export function useReservations(initialTab: ReservationTab) {
  const [tab, setTabState] = useState<ReservationTab>(initialTab);
  const [dates, setDatesState] = useState<ReservationDates>("any");
  const [page, setPage] = useState(1);
  const [bookings, setBookings] = useState<HostBookingSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<ReservationCounts>(EMPTY_COUNTS);
  /** Bookings ever, ignoring every filter; 0 means a host with no reservations yet. */
  const [ever, setEver] = useState<number | null>(null);
  const [countsReady, setCountsReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    getBookingUseCase()
      .getHostBookings({ ...queryFor(tab, dates), page, limit: RESERVATIONS_PAGE_SIZE })
      .then((result) => {
        if (cancelled) return;
        setBookings(result.bookings as HostBookingSummary[]);
        setTotal(result.total);
      })
      .catch(() => !cancelled && setError(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [tab, dates, page, reloadKey]);

  // Counts are secondary: a failure leaves the last known numbers in place.
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      ...RESERVATION_TABS.map((t) => countFor(t.value, dates)),
      countFor("all", "any"),
    ])
      .then((totals) => {
        if (cancelled) return;
        const next = { ...EMPTY_COUNTS };
        RESERVATION_TABS.forEach((t, i) => (next[t.value] = totals[i]));
        setCounts(next);
        setEver(totals[totals.length - 1]);
      })
      .catch(() => undefined)
      .finally(() => !cancelled && setCountsReady(true));
    return () => {
      cancelled = true;
    };
  }, [dates, reloadKey]);

  const setTab = useCallback((next: ReservationTab) => {
    setTabState(next);
    setPage(1);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    window.history.replaceState(null, "", url);
  }, []);

  const setDates = useCallback((next: ReservationDates) => {
    setDatesState(next);
    setPage(1);
  }, []);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);

  const decide = useCallback(
    async (id: string, decision: HostBookingDecision, reason?: string): Promise<boolean> => {
      setBusyId(id);
      try {
        await getBookingUseCase().updateHostBookingStatus(id, decision, reason);
        toast.success(DONE_MESSAGE[decision]);
        setReloadKey((k) => k + 1);
        return true;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Couldn't update the booking. Try again.");
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [],
  );

  return {
    tab,
    setTab,
    dates,
    setDates,
    page,
    setPage,
    totalPages: Math.max(1, Math.ceil(total / RESERVATIONS_PAGE_SIZE)),
    total,
    bookings,
    counts,
    ever,
    // Wait for the counts once, so a new host sees the right empty state straight away.
    loading: loading || !countsReady,
    error,
    retry,
    busyId,
    decide,
  };
}
