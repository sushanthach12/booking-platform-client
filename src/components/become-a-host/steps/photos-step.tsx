"use client";

import { ImageUploader } from "@/components/shared";
import { IBecomeHostPropertyFormData } from "@/domain/entities";
import { StepHeader } from "./step-header";

interface PhotosStepProps {
  formData: IBecomeHostPropertyFormData;
  setFormData: React.Dispatch<
    React.SetStateAction<IBecomeHostPropertyFormData>
  >;
}

/** Step 5: up to 5 photos; the first becomes the cover. Publishing happens here. */
export const PhotosStep = ({ formData, setFormData }: PhotosStepProps) => {
  return (
    <div className="flex w-full flex-col animate-in fade-in slide-in-from-bottom-2 duration-300">
      <StepHeader
        title="Add photos of your place"
        description="Add up to 5 photos. The first is your cover, the photo guests see in search. Tap the star on any photo to make it the cover."
      />

      <ImageUploader
        value={formData.images ?? []}
        onChange={(urls: string[]) =>
          setFormData((prev) => ({ ...prev, images: urls }))
        }
        maxImages={5}
        accept="image/*"
        formatHint="JPG, PNG, WEBP"
      />

      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        Bright, landscape shots of each room help guests picture their stay.
      </p>
    </div>
  );
};
