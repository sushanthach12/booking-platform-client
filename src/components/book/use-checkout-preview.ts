"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getBookingUseCase } from "@/domain/di";
import type {
  CheckoutBreakdown,
  CheckoutPropertyMeta,
} from "@/domain/entities";
import { COOKIE_KEYS, getCookie } from "@/lib/utils/cookies";

interface CheckoutPreviewInput {
  propertyId: string;
  checkIn: Date;
  checkOut: Date;
  nights: number;
  guests: number;
}

/**
 * Fetch the server's price quote for a stay, refetching when the dates or
 * guest count change. Signed-out visitors get no quote (the API needs a token).
 */
export function useCheckoutPreview({
  propertyId,
  checkIn,
  checkOut,
  nights,
  guests,
}: CheckoutPreviewInput) {
  const [breakdown, setBreakdown] = useState<CheckoutBreakdown | null>(null);
  const [propertyMeta, setPropertyMeta] = useState<CheckoutPropertyMeta | null>(
    null,
  );
  const [quoteToken, setQuoteToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const fetchPreview = useCallback(async () => {
    if (nights <= 0 || !getCookie(COOKIE_KEYS.AUTH_TOKEN)) return;
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const result = await getBookingUseCase().previewCheckout({
        propertyId,
        checkIn,
        checkOut,
        guests,
      });
      if (id !== requestId.current) return; // a newer request superseded this one
      setBreakdown(result.breakdown);
      setPropertyMeta(result.property);
      setQuoteToken(result.quoteToken);
    } catch (err) {
      if (id !== requestId.current) return;
      setBreakdown(null);
      setError(err instanceof Error ? err.message : "Couldn't load the price.");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [propertyId, checkIn, checkOut, nights, guests]);

  useEffect(() => {
    void fetchPreview();
  }, [fetchPreview]);

  return {
    breakdown,
    propertyMeta,
    quoteToken,
    loading,
    error,
    retry: fetchPreview,
  };
}
