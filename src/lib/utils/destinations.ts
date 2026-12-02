import type { HomeDestination } from "@/domain/entities";

/**
 * Known alternate spellings / old names, keyed by lower-case form, mapped to
 * the canonical city name shown in the UI.
 */
const CITY_ALIASES: Record<string, string> = {
  bangalore: "Bengaluru",
  bengaluru: "Bengaluru",
  bombay: "Mumbai",
  calcutta: "Kolkata",
  madras: "Chennai",
  gurgaon: "Gurugram",
  panjim: "Panaji",
  pondicherry: "Puducherry",
  cochin: "Kochi",
  trivandrum: "Thiruvananthapuram",
};

/**
 * Canonical city name for a raw listing city. Area-level values written as
 * "Area, City" (e.g. "Belandur, Bengaluru") collapse to the city, and known
 * aliases map to one spelling.
 */
export function canonicalCity(raw: string): string {
  const parts = raw.split(",").map((p) => p.trim()).filter(Boolean);
  const city = parts.length > 1 ? parts[parts.length - 1] : (parts[0] ?? raw);
  return CITY_ALIASES[city.toLowerCase()] ?? city;
}

/** URL/file slug for a canonical city name ("New Delhi" → "new-delhi"). */
export function citySlug(city: string): string {
  return city
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/**
 * Merges destinations that refer to the same city (aliases and "Area, City"
 * entries), keeping API order by first appearance. Counts are summed, the
 * lowest price wins, and the first available cover image is kept.
 */
export function mergeDestinations(items: HomeDestination[]): HomeDestination[] {
  const byCity = new Map<string, HomeDestination>();

  for (const item of items) {
    const city = canonicalCity(item.city);
    const key = city.toLowerCase();
    const existing = byCity.get(key);

    if (!existing) {
      byCity.set(key, { ...item, city });
      continue;
    }

    const prices = [existing.fromPrice, item.fromPrice].filter(
      (p): p is number => p != null,
    );
    byCity.set(key, {
      ...existing,
      state: existing.state ?? item.state,
      country: existing.country ?? item.country,
      propertyCount: existing.propertyCount + item.propertyCount,
      fromPrice: prices.length > 0 ? Math.min(...prices) : null,
      currency: existing.currency ?? item.currency,
      coverImage: existing.coverImage ?? item.coverImage,
    });
  }

  return Array.from(byCity.values());
}
