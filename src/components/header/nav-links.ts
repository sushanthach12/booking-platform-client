/**
 * Primary stay categories shown in every site header. Each `type` is a real
 * `PROPERTY_TYPES` value the search page filters on via `?type=`; an empty
 * `type` means all stays.
 */
export const STAY_NAV_LINKS = [
  { href: "/search", label: "All stays", type: "" },
  { href: "/search?type=villa", label: "Villas", type: "villa" },
  { href: "/search?type=apartment", label: "Apartments", type: "apartment" },
  { href: "/search?type=house", label: "Houses", type: "house" },
] as const;

export type StayNavType = (typeof STAY_NAV_LINKS)[number]["type"];
