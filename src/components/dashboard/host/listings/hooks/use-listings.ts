"use client";

import { getHostPropertyUseCase } from "@/domain/di";
import type { HostListingSummary } from "@/domain/entities";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { fetchHostListings } from "../utils/fetch-host-listings";

export type ListingFilter = "all" | "active" | "paused" | "draft";

/** The API's `inactive` is shown to hosts as "Paused". */
export function isPaused(status?: string): boolean {
  return status === "paused" || status === "inactive";
}

export function isDraft(status?: string): boolean {
  return status === "draft";
}

function matches(filter: ListingFilter, status?: string): boolean {
  if (filter === "all") return true;
  if (filter === "draft") return isDraft(status);
  if (filter === "paused") return isPaused(status);
  return !isDraft(status) && !isPaused(status);
}

function createdTime(listing: HostListingSummary): number {
  const t = listing.createdAt ? Date.parse(listing.createdAt) : NaN;
  return Number.isNaN(t) ? 0 : t;
}

/**
 * Loads the host's listings (live, paused and drafts), newest first, and
 * provides the All / Live / Paused / Drafts filter, an error state with retry,
 * and an optimistic pause/activate toggle.
 */
export function useListings() {
  const [listings, setListings] = useState<HostListingSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ListingFilter>("all");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchHostListings()
      .then((rows) => {
        if (cancelled) return;
        // The API already sorts newest first; keep it true if that ever changes.
        setListings([...rows].sort((a, b) => createdTime(b) - createdTime(a)));
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't load your listings.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  const counts = useMemo<Record<ListingFilter, number>>(
    () => ({
      all: listings.length,
      active: listings.filter((l) => matches("active", l.status)).length,
      paused: listings.filter((l) => matches("paused", l.status)).length,
      draft: listings.filter((l) => matches("draft", l.status)).length,
    }),
    [listings],
  );

  const filtered = useMemo(
    () => listings.filter((l) => matches(filter, l.status)),
    [listings, filter],
  );

  const toggleStatus = useCallback(async (listing: HostListingSummary) => {
    const nextApiStatus: "active" | "inactive" = isPaused(listing.status)
      ? "active"
      : "inactive";
    setListings((prev) =>
      prev.map((l) =>
        l.id === listing.id ? { ...l, status: nextApiStatus } : l,
      ),
    );
    try {
      await getHostPropertyUseCase().setListingStatus(
        listing.id,
        nextApiStatus,
      );
      toast.success(
        nextApiStatus === "inactive"
          ? "Listing paused"
          : "Listing is live again",
      );
    } catch (err) {
      setListings((prev) =>
        prev.map((l) =>
          l.id === listing.id ? { ...l, status: listing.status } : l,
        ),
      );
      toast.error(
        err instanceof Error ? err.message : "Couldn't update the listing.",
      );
    }
  }, []);

  return {
    listings: filtered,
    counts,
    loading,
    error,
    retry,
    filter,
    setFilter,
    toggleStatus,
  };
}
