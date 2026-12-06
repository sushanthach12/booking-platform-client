/**
 * Place autocomplete for the location inputs, backed by Photon (OpenStreetMap
 * data, built for search-as-you-type with prefix matching). Results are
 * limited to India and re-ranked so cities and states beat same-named hamlets.
 */

const PHOTON_URL = "https://photon.komoot.io/api/";
/** Rough bounding box of India: minLon, minLat, maxLon, maxLat. */
const INDIA_BBOX = "68.1,6.5,97.5,35.7";
const MAX_SUGGESTIONS = 6;

export interface PlaceSuggestion {
  placeId: string;
  mainText: string;
  secondaryText: string;
  lat: number;
  lng: number;
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_id: number;
    osm_type: string;
    osm_key: string;
    osm_value: string;
    countrycode?: string;
    name?: string;
    district?: string;
    city?: string;
    county?: string;
    state?: string;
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

/**
 * Search places in India matching `query`. Returns [] on network or HTTP
 * failure, so a flaky geocoder never blocks a plain-text search.
 */
export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
): Promise<PlaceSuggestion[]> {
  const params = new URLSearchParams({
    q: query,
    lang: "en",
    limit: "15",
    bbox: INDIA_BBOX,
  });
  params.append("osm_tag", "place");
  params.append("osm_tag", "boundary:administrative");

  const res = await fetch(`${PHOTON_URL}?${params}`, { signal });
  if (!res.ok) return [];
  const data: { features?: PhotonFeature[] } = await res.json();

  const q = query.trim().toLowerCase();
  const seen = new Set<string>();

  return (data.features ?? [])
    .filter((f) => f.properties.countrycode === "IN" && f.properties.name)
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
    .map(({ f }) => ({
      placeId: `${f.properties.osm_type}${f.properties.osm_id}`,
      mainText: f.properties.name!,
      secondaryText: secondaryText(f),
      lng: f.geometry.coordinates[0],
      lat: f.geometry.coordinates[1],
    }));
}
