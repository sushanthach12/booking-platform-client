import { MapPicker, type MapLocation } from "@/components/map/map-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEFAULT_PROPERTY_COORDINATES,
  type IBecomeHostPropertyFormData,
} from "@/domain/entities";
import { FIELD_CLASS, LABEL_CLASS } from "./field-styles";
import { StepHeader } from "./step-header";

interface LocationStepProps {
  formData: IBecomeHostPropertyFormData;
  setFormData: React.Dispatch<
    React.SetStateAction<IBecomeHostPropertyFormData>
  >;
}

/**
 * Map search and pin plus the editable postal address. Step 2 of the
 * become-a-host wizard, and the Location step of editing a listing.
 */
export const LocationStep = ({ formData, setFormData }: LocationStepProps) => {
  const mapValue: MapLocation = {
    // Saved listings can return coordinates as strings, or none at all.
    latitude: Number(formData.latitude) || DEFAULT_PROPERTY_COORDINATES.latitude,
    longitude:
      Number(formData.longitude) || DEFAULT_PROPERTY_COORDINATES.longitude,
    addressLine1: formData.addressLine1,
    addressLine2: formData.addressLine2,
    city: formData.city,
    state: formData.state,
    country: formData.country,
    postalCode: formData.postalCode,
  };

  const handleMapChange = (location: MapLocation) => {
    setFormData((prev) => ({
      ...prev,
      latitude: location.latitude,
      longitude: location.longitude,
      addressLine1: location.addressLine1,
      addressLine2: location.addressLine2,
      city: location.city,
      state: location.state,
      country: location.country,
      postalCode: location.postalCode,
    }));
  };

  const field = (
    key: keyof IBecomeHostPropertyFormData,
    placeholder: string,
    autoComplete: string,
  ) => (
    <Input
      id={`location-${key}`}
      type="text"
      autoComplete={autoComplete}
      value={(formData[key] as string) ?? ""}
      onChange={(e) =>
        setFormData((prev) => ({ ...prev, [key]: e.target.value }))
      }
      className={FIELD_CLASS}
      placeholder={placeholder}
    />
  );

  const labelled = (
    key: keyof IBecomeHostPropertyFormData,
    label: React.ReactNode,
    control: React.ReactNode,
  ) => (
    <div className="space-y-2">
      <Label htmlFor={`location-${key}`} className={LABEL_CLASS}>
        {label}
      </Label>
      {control}
    </div>
  );

  return (
    <div className="flex w-full flex-col animate-in fade-in slide-in-from-bottom-2 duration-300">
      <StepHeader
        title="Where's your place?"
        description="Search or drop the pin, then check the address. Guests see the exact address only after they book."
      />

      <div className="mb-8">
        <MapPicker
          value={mapValue}
          onChange={handleMapChange}
          mapHeight="300px"
        />
      </div>

      <div className="space-y-6">
        {labelled(
          "addressLine1",
          "Street address",
          field(
            "addressLine1",
            "e.g. 14, 2nd Cross, Indiranagar",
            "address-line1",
          ),
        )}
        {labelled(
          "addressLine2",
          <>
            Flat, floor or landmark{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </>,
          field(
            "addressLine2",
            "e.g. Flat 3B, near the metro station",
            "address-line2",
          ),
        )}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {labelled(
            "city",
            "City",
            field("city", "e.g. Bengaluru", "address-level2"),
          )}
          {labelled(
            "state",
            "State",
            field("state", "e.g. Karnataka", "address-level1"),
          )}
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {labelled(
            "country",
            "Country",
            field("country", "e.g. India", "country-name"),
          )}
          {labelled(
            "postalCode",
            "PIN code",
            field("postalCode", "e.g. 560038", "postal-code"),
          )}
        </div>
      </div>
    </div>
  );
};
