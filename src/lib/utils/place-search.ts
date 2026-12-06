/**
 * The one place lookup for every location input, backed by Photon
 * (OpenStreetMap data, built for search-as-you-type with prefix matching).
 * Results are limited to India.
 *
 * Two scopes:
 * - `place` (guests searching where to stay): towns, areas and states,
 *   re-ranked so cities beat same-named hamlets.
 * - `address` (hosts placing a listing): street addresses, buildings and
 *   areas, each with its postal parts so a form can be filled from it.
 */

const PHOTON_URL = "https://photon.komoot.io/api/";
const PHOTON_REVERSE_URL = "https://photon.komoot.io/reverse";
/** Rough bounding box of India: minLon, minLat, maxLon, maxLat. */
const INDIA_BBOX = "68.1,6.5,97.5,35.7";
const MAX_SUGGESTIONS = 6;

export type PlaceSearchScope = "place" | "address";

/** The postal parts of a result, ready for an address form. */
export interface PlaceAddress {
  /** House number, street and area, e.g. "14, 1st Cross Road, Indiranagar". */
  addressLine1: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface PlaceSuggestion {
  placeId: string;
  mainText: string;
  secondaryText: string;
  lat: number;
  lng: number;
  address: PlaceAddress;
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_id: number;
    osm_type: string;
    osm_key: string;
    osm_value: string;
    /** Photon's layer: house, street, locality, district, city, county, state, country. */
    type?: string;
    countrycode?: string;
    name?: string;
    housenumber?: string;
    street?: string;
    locality?: string;
    district?: string;
    city?: string;
    county?: string;
    state?: string;
    country?: string;
    postcode?: string;
  };
}

/**
 * Lower = more useful to a traveller. Kinds not listed (hamlets, farms,
 * isolated dwellings, plots) are dropped: nobody books a stay by them.
 */
const PLACE_RANK: Record<string, number> = {
  state: 0,
  city: 1,
  town: 2,
  island: 2,
  suburb: 3,
  quarter: 3,
  neighbourhood: 4,
  administrative: 5, // districts / counties
  village: 6,
};

function rankOf(f: PhotonFeature): number | undefined {
  return PLACE_RANK[f.properties.osm_value];
}

/** Places big enough to need only their state as context. */
const STATE_CONTEXT_ONLY = new Set(["city", "town", "island", "administrative"]);

function secondaryText(f: PhotonFeature): string {
  const { name, district, city, county, state, osm_value } = f.properties;
  if (osm_value === "state") return "India";
  if (STATE_CONTEXT_ONLY.has(osm_value)) return state ?? "India";
  // Neighbourhoods and villages: the town or district they sit in, then the state.
  const parts = [city ?? district ?? county, state].filter(
    (p): p is string => Boolean(p) && p !== name,
  );
  return [...new Set(parts)].join(", ") || "India";
}

/** Non-empty, distinct strings in order. */
function distinct(parts: (string | undefined)[]): string[] {
  return [...new Set(parts.filter((p): p is string => Boolean(p?.trim())))];
}

/** Postal parts of a Photon feature, whatever its kind. */
function addressOf(f: PhotonFeature): PlaceAddress {
  const p = f.properties;
  const layer = p.type;
  const isArea = layer === "locality" || layer === "district";
  const isPoi = layer === "house" && p.osm_key !== "place" && Boolean(p.name);
  const street = p.street
    ? p.housenumber
      ? `${p.housenumber}, ${p.street}`
      : p.street
    : undefined;

  let line1: string[] = [];
  if (layer === "house") line1 = distinct([isPoi ? p.name : undefined, street, p.locality]);
  else if (layer === "street") line1 = distinct([p.name, p.locality ?? p.district]);
  else if (isArea) line1 = distinct([p.name]);

  return {
    addressLine1: line1.join(", "),
    city: p.city ?? (layer === "city" ? p.name : undefined) ?? p.county ?? p.district ?? "",
    state: p.state ?? (layer === "state" ? p.name : undefined) ?? "",
    country: p.country ?? "India",
    postalCode: p.postcode ?? "",
  };
}

function toSuggestion(f: PhotonFeature, mainText: string, secondary: string): PlaceSuggestion {
  return {
    placeId: `${f.properties.osm_type}${f.properties.osm_id}`,
    mainText,
    secondaryText: secondary,
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
    address: addressOf(f),
  };
}

async function photon(url: string, signal?: AbortSignal): Promise<PhotonFeature[]> {
  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data: { features?: PhotonFeature[] } = await res.json();
  return (data.features ?? []).filter((f) => f.properties.countrycode === "IN");
}

/** Towns, areas and states: what a guest types to find a stay. */
function rankPlaces(features: PhotonFeature[], query: string): PlaceSuggestion[] {
  const q = query.trim().toLowerCase();
  const seen = new Set<string>();

  return features
    .filter((f) => f.properties.name)
    .map((f, order) => ({ f, order, rank: rankOf(f) }))
    .filter((x): x is { f: PhotonFeature; order: number; rank: number } => x.rank !== undefined)
    .sort((a, b) => {
      // Names that start with what was typed come first, then by place kind,
      // then Photon's own relevance order.
      const aPrefix = a.f.properties.name!.toLowerCase().startsWith(q) ? 0 : 1;
      const bPrefix = b.f.properties.name!.toLowerCase().startsWith(q) ? 0 : 1;
      return aPrefix - bPrefix || a.rank - b.rank || a.order - b.order;
    })
    .filter(({ f }) => {
      // "Jaipur" the city and "Jaipur" the district are one choice to a guest.
      const key = `${f.properties.name}|${f.properties.state ?? ""}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_SUGGESTIONS)
    .map(({ f }) => toSuggestion(f, f.properties.name!, secondaryText(f)));
}

/** Labels for an address result: the building or street, then where it is. */
function addressLabel(f: PhotonFeature): { main: string; secondary: string } | null {
  const p = f.properties;
  const street = p.street && (p.housenumber ? `${p.housenumber}, ${p.street}` : p.street);
  const main = (p.type === "house" ? (p.name ?? street) : p.name) ?? street;
  if (!main) return null;
  const secondary = distinct([
    p.type === "house" && p.name ? street : undefined,
    p.locality,
    p.city ?? p.district ?? p.county,
    p.state,
  ]).filter((part) => part !== main);
  return { main, secondary: secondary.join(", ") || "India" };
}

/** Streets, buildings and areas, in Photon's relevance order. */
function rankAddresses(features: PhotonFeature[]): PlaceSuggestion[] {
  const seen = new Set<string>();
  const out: PlaceSuggestion[] = [];
  for (const f of features) {
    const label = addressLabel(f);
    if (!label) continue;
    const key = `${label.main}|${label.secondary}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(toSuggestion(f, label.main, label.secondary));
    if (out.length === MAX_SUGGESTIONS) break;
  }
  return out;
}

/**
 * Search India for `query`. Returns [] on HTTP failure, so a flaky geocoder
 * never blocks a plain-text search; a network error or abort rejects.
 */
export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
  scope: PlaceSearchScope = "place",
): Promise<PlaceSuggestion[]> {
  const params = new URLSearchParams({
    q: query,
    lang: "en",
    limit: "15",
    bbox: INDIA_BBOX,
  });
  if (scope === "place") {
    params.append("osm_tag", "place");
    params.append("osm_tag", "boundary:administrative");
  }

  const features = await photon(`${PHOTON_URL}?${params}`, signal);
  return scope === "place" ? rankPlaces(features, query) : rankAddresses(features);
}

/**
 * The address nearest a point, for a dropped or dragged map pin. Returns
 * null when nothing is found or the point is outside India.
 */
export async function reverseGeocode(
  lat: number,
  lng: number,
  signal?: AbortSignal,
): Promise<PlaceAddress | null> {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lng), lang: "en" });
  const [feature] = await photon(`${PHOTON_REVERSE_URL}?${params}`, signal);
  return feature ? addressOf(feature) : null;
}
