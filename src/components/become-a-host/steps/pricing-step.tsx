import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TimePicker } from "@/components/ui/time-picker";
import { IBecomeHostPropertyFormData } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { IndianRupee } from "lucide-react";
import { FIELD_CLASS, LABEL_CLASS } from "./field-styles";
import { StepHeader } from "./step-header";

interface PricingStepProps {
  formData: IBecomeHostPropertyFormData;
  setFormData: React.Dispatch<
    React.SetStateAction<IBecomeHostPropertyFormData>
  >;
}

/** Step 3: nightly price (INR), stay length, guest cap, check-in/out times. */
export const PricingStep = ({ formData, setFormData }: PricingStepProps) => {
  const handleNumberInput =
    (field: keyof IBecomeHostPropertyFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      if (value === "") {
        setFormData({ ...formData, [field]: 0 });
        return;
      }
      if (!/^\d+$/.test(value)) return;
      setFormData({ ...formData, [field]: Number(value) });
    };

  const blockInvalidKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      !/[0-9]/.test(e.key) &&
      !["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"].includes(e.key)
    ) {
      e.preventDefault();
    }
  };

  const numberInputProps = (field: keyof IBecomeHostPropertyFormData) => ({
    type: "text" as const,
    inputMode: "numeric" as const,
    value: (formData[field] as number) === 0 ? "" : (formData[field] as number),
    onChange: handleNumberInput(field),
    onKeyDown: blockInvalidKeys,
    id: `pricing-${field}`,
    className: FIELD_CLASS,
  });

  const numberField = (
    field: keyof IBecomeHostPropertyFormData,
    label: string,
    placeholder: string,
  ) => (
    <div className="space-y-2">
      <Label htmlFor={`pricing-${field}`} className={LABEL_CLASS}>
        {label}
      </Label>
      <Input {...numberInputProps(field)} placeholder={placeholder} />
    </div>
  );

  const timeField = (
    id: string,
    label: string,
    key: "checkInTime" | "checkOutTime",
  ) => (
    <div className="space-y-2">
      <Label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </Label>
      <TimePicker
        id={id}
        value={formData[key]}
        onChange={(value) => setFormData({ ...formData, [key]: value })}
        className={FIELD_CLASS}
      />
    </div>
  );

  return (
    <div className="flex w-full flex-col animate-in fade-in slide-in-from-bottom-2 duration-300">
      <StepHeader
        title="Set your price and stay rules"
        description="Guests see your nightly rate plus taxes and the service fee as one total before they book."
      />

      <div className="space-y-10">
        <section aria-labelledby="price-heading" className="space-y-2">
          <Label
            id="price-heading"
            htmlFor="pricing-basePrice"
            className={LABEL_CLASS}
          >
            Price per night
          </Label>
          <div className="relative max-w-xs">
            <IndianRupee
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              {...numberInputProps("basePrice")}
              placeholder="2500"
              aria-describedby="price-hint"
              className={cn(FIELD_CLASS, "pl-10 text-lg font-medium")}
            />
          </div>
          <p id="price-hint" className="text-sm text-muted-foreground">
            In rupees, before taxes and fees.
          </p>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="mb-5 font-display text-lg font-medium tracking-[-0.015em] text-foreground">
            Stay length and guests
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {numberField("minNights", "Minimum nights", "1")}
            {numberField("maxNights", "Maximum nights", "30")}
            {numberField("maxGuests", "Maximum guests", "2")}
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="mb-5 font-display text-lg font-medium tracking-[-0.015em] text-foreground">
            Check-in and check-out
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {timeField("check-in-time", "Check-in from", "checkInTime")}
            {timeField("check-out-time", "Check-out by", "checkOutTime")}
          </div>
        </section>
      </div>
    </div>
  );
};
