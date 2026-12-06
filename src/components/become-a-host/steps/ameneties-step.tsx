import { AMENITIES, IBecomeHostPropertyFormData } from "@/domain/entities";
import { cn } from "@/lib/utils";
import {
  Car,
  Check,
  Flame,
  Info,
  Shirt,
  Tv,
  Utensils,
  Waves,
  Wifi,
  Wind,
} from "lucide-react";
import { StepHeader } from "./step-header";

interface AmenitiesStepProps {
  formData: IBecomeHostPropertyFormData;
  setFormData: React.Dispatch<
    React.SetStateAction<IBecomeHostPropertyFormData>
  >;
}

const getAmenityIcon = (name: string, className?: string) => {
  switch (name) {
    case "WiFi":
      return <Wifi className={className} strokeWidth={1.5} />;
    case "Kitchen":
      return <Utensils className={className} strokeWidth={1.5} />;
    case "Parking":
      return <Car className={className} strokeWidth={1.5} />;
    case "Air Conditioning":
      return <Wind className={className} strokeWidth={1.5} />;
    case "Heating":
      return <Flame className={className} strokeWidth={1.5} />;
    case "Washer":
      return <Waves className={className} strokeWidth={1.5} />;
    case "Dryer":
      return <Shirt className={className} strokeWidth={1.5} />;
    case "TV":
      return <Tv className={className} strokeWidth={1.5} />;
    default:
      return <Info className={className} strokeWidth={1.5} />;
  }
};

/** Step 4: toggle tiles for the amenities guests can use. */
export const AmenitiesStep = ({
  formData,
  setFormData,
}: AmenitiesStepProps) => {
  const toggleAmenity = (amenity: string) => {
    setFormData({
      ...formData,
      amenities: formData.amenities.includes(amenity)
        ? formData.amenities.filter((a) => a !== amenity)
        : [...formData.amenities, amenity],
    });
  };

  const count = formData.amenities.length;

  return (
    <div className="flex w-full flex-col animate-in fade-in slide-in-from-bottom-2 duration-300">
      <StepHeader
        title="What can guests use?"
        description="Pick everything that's available. You can add more after you publish."
      />

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        {count === 0 ? "None selected yet" : `${count} selected`}
      </p>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4">
        {AMENITIES.map((amenity) => {
          const isSelected = formData.amenities.includes(amenity.name);
          return (
            <li key={amenity.name}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleAmenity(amenity.name)}
                className={cn(
                  "relative flex min-h-28 w-full flex-col items-start justify-between gap-4 rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-[3px] focus-visible:ring-primary/20 md:p-5",
                  isSelected
                    ? "border-primary bg-primary/[0.04] shadow-[inset_0_0_0_1px_var(--primary)]"
                    : "border-border bg-card hover:border-foreground/30",
                )}
              >
                {getAmenityIcon(amenity.name, "size-7 text-foreground")}
                <span className="text-base font-medium text-foreground">
                  {amenity.name}
                </span>
                {isSelected && (
                  <span
                    aria-hidden
                    className="absolute top-3 right-3 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
                  >
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
