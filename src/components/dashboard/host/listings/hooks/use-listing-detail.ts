"use client";

import {
  getBookingUseCase,
  getHostPropertyUseCase,
  getReviewUseCase,
} from "@/domain/di";
import type {
  HostBookingSummary,
  HostListingSummary,
  IBecomeHostPropertyFormData,
} from "@/domain/entities";
import type { IHostReview } from "@/domain/interfaces";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchHostListings } from "../utils/fetch-host-listings";
import { isPaused } from "./use-listings";

/** The API caps `limit` at 100 for bookings and reviews. */
const PAGE_LIMIT = 100;

/** This listing's row from the host list (status, rating, location). */
async function fetchListingSummary(
  propertyId: string,
): Promise<HostListingSummary | null> {
  try {
    const listings = await fetchHostListings();
    return listings.find((l) => l.id === propertyId) ?? null;
  } catch {
    return null;
  }
}

interface ListingDetailData {
  form: IBecomeHostPropertyFormData;
  summary: HostListingSummary | null;
  bookings: HostBookingSummary[];
  reviews: IHostReview[];
}

/**
 * Loads everything the listing page shows: the listing itself (about,
 * amenities, rules, pricing, photos), its status and rating, and this
 * listing's bookings and reviews (filtered by the API, not by title).
 * Exposes a retry and an optimistic pause / turn-on toggle.
 */
export function useListingDetail(propertyId: string) {
  const [data, setData] = useState<ListingDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getHostPropertyUseCase().getPropertyForEdit(propertyId),
      fetchListingSummary(propertyId),
      getBookingUseCase()
        .getHostBookings({ propertyId, limit: PAGE_LIMIT })
        .then((r) => r.bookings as HostBookingSummary[])
        .catch(() => [] as HostBookingSummary[]),
      getReviewUseCase()
        .getReviews({ propertyId, page: 1, limit: PAGE_LIMIT })
        .then((r) => r.items)
        .catch(() => [] as IHostReview[]),
    ])
      .then(([edit, summary, bookings, reviews]) => {
        if (cancelled) return;
        if (!edit) {
          setError("We couldn't open this listing.");
          return;
        }
        setData({ form: edit.form, summary, bookings, reviews });
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError("We couldn't open this listing.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [propertyId, attempt]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  const currentStatus = data?.summary?.status;

  const toggleStatus = useCallback(async () => {
    const next: "active" | "inactive" = isPaused(currentStatus)
      ? "active"
      : "inactive";
    const setStatus = (status: string | undefined) =>
      setData((prev) =>
        prev?.summary
          ? { ...prev, summary: { ...prev.summary, status } }
          : prev,
      );
    setStatus(next);
    try {
      await getHostPropertyUseCase().setListingStatus(propertyId, next);
      toast.success(
        next === "inactive" ? "Listing paused" : "Listing is live again",
      );
    } catch (err) {
      setStatus(currentStatus);
      toast.error(
        err instanceof Error ? err.message : "Couldn't update the listing.",
      );
    }
  }, [propertyId, currentStatus]);

  return { data, loading, error, retry, toggleStatus };
}
