import { API_CONSTANTS, apiUrl } from "@/domain/constants/api.constant";
import type { HostListingSummary } from "@/domain/entities";
import { getJsonHeaders } from "@/lib/utils/auth-headers";

/** The API caps `limit` at 100; one page covers any realistic host. */
const HOST_LISTINGS_LIMIT = 100;

/** One row of `GET /properties/host/me` (see `.claude/refs/api.md`). */
interface RawHostListing {
  id: string;
  title?: string | null;
  description?: string | null;
  slug?: string;
  propertyType?: string;
  status?: string;
  coverImage?: string | null;
  location?: { city?: string; state?: string; country?: string } | null;
  pricing?: { basePrice?: number | string; currency?: string } | null;
  ratings?: { averageRating?: number | string; totalReviews?: number } | null;
  createdAt?: string;
  updatedAt?: string;
}

function toNumber(value: number | string | undefined): number | undefined {
  if (value == null || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

/** "Indiranagar, Bengaluru" style label from the nested location. */
function locationLabel(
  location: RawHostListing["location"],
): string | undefined {
  if (!location) return undefined;
  const parts = [location.city, location.state || location.country].filter(
    (p): p is string => Boolean(p && p.trim()),
  );
  return parts.length ? parts.join(", ") : undefined;
}

/** Maps an API row to the flat summary the host dashboard renders. */
export function mapHostListing(raw: RawHostListing): HostListingSummary {
  const reviewCount = raw.ratings?.totalReviews ?? 0;
  return {
    id: raw.id,
    title: raw.title?.trim() || "Untitled listing",
    description: raw.description ?? undefined,
    slug: raw.slug,
    propertyType: raw.propertyType,
    status: raw.status,
    coverImage: raw.coverImage ?? null,
    basePrice: toNumber(raw.pricing?.basePrice),
    currency: raw.pricing?.currency ?? "INR",
    rating: reviewCount > 0 ? toNumber(raw.ratings?.averageRating) : undefined,
    reviewCount,
    location: locationLabel(raw.location),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

/**
 * Loads every listing the signed-in host owns, newest first (the API sorts by
 * creation date). Soft-deleted listings are excluded server-side.
 * @throws Error when the request fails.
 */
export async function fetchHostListings(): Promise<HostListingSummary[]> {
  const url = `${apiUrl(API_CONSTANTS.ENDPOINTS.PROPERTIES.HOST_ME)}?limit=${HOST_LISTINGS_LIMIT}`;
  const res = await fetch(url, { headers: getJsonHeaders() });
  if (!res.ok) throw new Error("We couldn't load your listings.");
  const json: {
    data?: { results?: RawHostListing[]; properties?: RawHostListing[] };
  } = await res.json();
  const rows = json.data?.results ?? json.data?.properties ?? [];
  return rows.map(mapHostListing);
}
