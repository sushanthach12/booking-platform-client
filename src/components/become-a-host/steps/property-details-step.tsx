import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { IBecomeHostPropertyFormData, PROPERTY_TYPES } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { FIELD_CLASS, LABEL_CLASS } from "./field-styles";
import { StepHeader } from "./step-header";

interface PropertyDetailsStepProps {
  formData: IBecomeHostPropertyFormData;
  setFormData: React.Dispatch<
    React.SetStateAction<IBecomeHostPropertyFormData>
  >;
}

/** Step 1: property type, title and description. */
export const PropertyDetailsStep = ({
  formData,
  setFormData,
}: PropertyDetailsStepProps) => {
  return (
    <div className="flex w-full flex-col animate-in fade-in slide-in-from-bottom-2 duration-300">
      <StepHeader
        title="Tell us about your place"
        description="Start with the basics. You can change any of this later."
      />

      <div className="space-y-7">
        <div className="space-y-2">
          <Label htmlFor="property-type" className={LABEL_CLASS}>
            Property type
          </Label>
          <Select
            value={formData.propertyType}
            onValueChange={(v) => setFormData({ ...formData, propertyType: v })}
          >
            <SelectTrigger
              id="property-type"
              className={cn(FIELD_CLASS, "data-[size=default]:h-12")}
            >
              <SelectValue placeholder="Choose a type" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {PROPERTY_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="property-title" className={LABEL_CLASS}>
            Title
          </Label>
          <Input
            id="property-title"
            type="text"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            className={FIELD_CLASS}
            placeholder="e.g. Sunlit cottage near Baga Beach"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="property-description" className={LABEL_CLASS}>
            Description
          </Label>
          <Textarea
            id="property-description"
            value={formData.description}
            rows={7}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className={cn(
              FIELD_CLASS,
              "h-auto min-h-44 resize-y py-3 leading-relaxed md:text-base",
            )}
            placeholder="What makes your place special? Mention the space, the neighbourhood and what's nearby."
          />
        </div>
      </div>
    </div>
  );
};
