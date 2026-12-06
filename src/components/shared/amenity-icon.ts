import {
  AirVent,
  ArrowUpDown,
  Bath,
  Camera,
  Car,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Flame,
  type LucideIcon,
  Monitor,
  ShieldAlert,
  Tv,
  UtensilsCrossed,
  Waves,
  Wifi,
} from "lucide-react";

const AMENITY_ICONS: Array<{ match: RegExp; Icon: LucideIcon }> = [
  { match: /kitchen/i, Icon: UtensilsCrossed },
  { match: /wifi|wi-fi|wireless/i, Icon: Wifi },
  { match: /parking|car/i, Icon: Car },
  { match: /tv|television/i, Icon: Tv },
  { match: /workspace|desk|work/i, Icon: Monitor },
  { match: /wash|laundry|washer|dryer/i, Icon: Droplets },
  { match: /air ?con|\bac\b|cooling/i, Icon: AirVent },
  { match: /heat/i, Icon: Flame },
  { match: /pool/i, Icon: Waves },
  { match: /gym|fitness/i, Icon: Dumbbell },
  { match: /bath|tub|toiletr/i, Icon: Bath },
  { match: /carbon|co alarm|smoke|detector|first aid|extinguisher/i, Icon: ShieldAlert },
  { match: /camera|security/i, Icon: Camera },
  { match: /lift|elevator/i, Icon: ArrowUpDown },
];

/** Line icon for an amenity name; a check mark when nothing specific fits. */
export function getAmenityIcon(amenity: string): LucideIcon {
  return AMENITY_ICONS.find(({ match }) => match.test(amenity))?.Icon ?? CheckCircle2;
}
