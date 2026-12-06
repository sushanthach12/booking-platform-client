"use client";

import { getHostPropertyUseCase } from "@/domain/di";
import {
  DEFAULT_PROPERTY_COORDINATES,
  type IBecomeHostPropertyFormData,
} from "@/domain/entities";
import { MAX_LISTING_PHOTOS } from "@/constant/app.constant";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { buildOrderedPhotos } from "@/lib/utils/photo-order";
import { uploadActions } from "@/store/actions/upload.actions";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

export const EDIT_STEPS = [
  { key: "details", title: "Property details" },
  { key: "location", title: "Location" },
  { key: "pricing", title: "Pricing and stays" },
  { key: "amenities", title: "Amenities and rules" },
  { key: "photos", title: "Photos" },
] as const;

const DEFAULT_FORM: IBecomeHostPropertyFormData = {
  title: "",
  description: "",
  propertyType: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
  latitude: DEFAULT_PROPERTY_COORDINATES.latitude,
  longitude: DEFAULT_PROPERTY_COORDINATES.longitude,
  basePrice: 0,
  currency: "INR",
  minNights: 1,
  maxNights: 30,
  maxGuests: 1,
  checkInTime: "15:00",
  checkOutTime: "11:00",
  amenities: [],
  rules: [],
  images: [],
};

/**
 * Loads a listing into the edit form and saves it one section at a time,
 * through the same step endpoints the become-a-host wizard uses.
 */
export function useEditListing(
  propertyId: string,
  initialData: IBecomeHostPropertyFormData | null,
) {
  const dispatch = useAppDispatch();
  const useCase = useMemo(() => getHostPropertyUseCase(), []);
  const completedImages = useAppSelector((s) => s.upload.completedImages);

  const [formData, setFormData] = useState<IBecomeHostPropertyFormData>(
    initialData ? { ...DEFAULT_FORM, ...initialData } : DEFAULT_FORM,
  );
  const [loading, setLoading] = useState(!initialData);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (initialData) return;
    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    useCase
      .getPropertyForEdit(propertyId)
      .then((result) => {
        if (cancelled) return;
        if (!result) {
          setLoadError(true);
          return;
        }
        setFormData({ ...DEFAULT_FORM, ...result.form });
        // Seed Redux with the stored photos so the uploader shows them.
        if (result.imageMetadata.length) {
          dispatch(uploadActions.preload(result.imageMetadata));
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [propertyId, initialData, useCase, dispatch, attempt]);

  /** Save one section. Resolves true on success; shows a toast and resolves false on failure. */
  const saveStep = useCallback(
    async (step: number): Promise<boolean> => {
      setSaving(true);
      try {
        if (step === 0) {
          await useCase.saveBasicInfo(propertyId, {
            title: formData.title,
            description: formData.description,
            propertyType: formData.propertyType,
          });
        } else if (step === 1) {
          await useCase.stepSaveLocation(propertyId, formData);
        } else if (step === 2) {
          await useCase.stepSavePricing(propertyId, formData);
        } else if (step === 3) {
          await useCase.stepSaveAmenities(propertyId, formData);
        } else if (step === 4) {
          // formData.images holds existing and new photos in the host's order (first = cover).
          const photos = buildOrderedPhotos(
            formData.images ?? [],
            completedImages,
            MAX_LISTING_PHOTOS,
          );
          if (photos.length) await useCase.stepSavePhotos(propertyId, photos);
        }
        return true;
      } catch (err) {
        toast.error(
          err instanceof Error && err.message
            ? err.message
            : "We couldn't save these changes. Try again.",
        );
        return false;
      } finally {
        setSaving(false);
      }
    },
    [formData, propertyId, useCase, completedImages],
  );

  return {
    formData,
    setFormData,
    loading,
    loadError,
    saving,
    saveStep,
    retry: () => setAttempt((n) => n + 1),
  };
}
