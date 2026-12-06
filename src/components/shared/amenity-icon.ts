import {
  AirVent,
  ArrowUpDown,
  Bath,
  Camera,
  Car,
  Check,
  Coffee,
  Droplets,
  Dumbbell,
  Fan,
  Flame,
  type LucideIcon,
  Monitor,
  Refrigerator,
  ShieldAlert,
  Shirt,
  ShowerHead,
  Trees,
  Tv,
  UtensilsCrossed,
  Waves,
  Wifi,
} from "lucide-react";

/** First match wins, so more specific names come before broader ones. */
const AMENITY_ICONS: Array<{ match: RegExp; Icon: LucideIcon }> = [
  { match: /hot water|geyser|shower/i, Icon: ShowerHead },
  { match: /fridge|refrigerator/i, Icon: Refrigerator },
  { match: /breakfast|coffee|tea/i, Icon: Coffee },
  { match: /kitchen/i, Icon: UtensilsCrossed },
  { match: /wifi|wi-fi|wireless|internet/i, Icon: Wifi },
  { match: /parking|car/i, Icon: Car },
  { match: /tv|television/i, Icon: Tv },
  { match: /workspace|desk|work/i, Icon: Monitor },
  { match: /iron/i, Icon: Shirt },
  { match: /wash|laundry|washer|dryer/i, Icon: Droplets },
  { match: /air ?con|\bac\b|cooling/i, Icon: AirVent },
  { match: /fan/i, Icon: Fan },
  { match: /heat/i, Icon: Flame },
  { match: /pool/i, Icon: Waves },
  { match: /garden|lawn|terrace|balcony/i, Icon: Trees },
  { match: /gym|fitness/i, Icon: Dumbbell },
  { match: /bath|tub|toiletr/i, Icon: Bath },
  { match: /carbon|co alarm|smoke|detector|first aid|extinguisher/i, Icon: ShieldAlert },
  { match: /camera|security/i, Icon: Camera },
  { match: /lift|elevator/i, Icon: ArrowUpDown },
];

/** Line icon for an amenity name; a plain check when nothing specific fits. */
export function getAmenityIcon(amenity: string): LucideIcon {
  return AMENITY_ICONS.find(({ match }) => match.test(amenity))?.Icon ?? Check;
}
