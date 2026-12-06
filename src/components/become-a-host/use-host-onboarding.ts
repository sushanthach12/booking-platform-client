"use client";

import { MAX_LISTING_PHOTOS } from "@/constant/app.constant";
import { getAuthUseCase, getHostPropertyUseCase } from "@/domain/di";
import {
  DEFAULT_PROPERTY_COORDINATES,
  IBecomeHostPropertyFormData,
} from "@/domain/entities";
import { useAppSelector } from "@/hooks/redux";
import { COOKIE_KEYS, getCookie } from "@/lib/utils/cookies";
import { buildOrderedPhotos } from "@/lib/utils/photo-order";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

const MAX_IMAGES = MAX_LISTING_PHOTOS;
const SESSION_KEY_PROPERTY_ID = "draft_property_id";
const SESSION_KEY_STEP = "draft_current_step";

/**
 * State and persistence for the become-a-host wizard: auth check, draft
 * restore (session → ?draftId → server resume), and the per-step save calls.
 * Step 0 is the welcome screen; steps 1–5 each save to the API on "Next".
 */
export function useHostOnboarding() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hostPropertyUseCase = useMemo(() => getHostPropertyUseCase(), []);
  const authUseCase = useMemo(() => getAuthUseCase(), []);
  const completedImages = useAppSelector((s) => s.upload.completedImages);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPublishing, setIsPublishing] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [draftPropertyId, setDraftPropertyId] = useState<string | null>(null);
  const [formData, setFormData] = useState<IBecomeHostPropertyFormData>({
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
  });

  // Check authentication on mount; restore draft session if available
  useEffect(() => {
    const checkAuth = async () => {
      if (typeof window === "undefined") return;

      const authToken = getCookie(COOKIE_KEYS.AUTH_TOKEN);
      const currentUser = getCookie(COOKIE_KEYS.AUTH_USER);
      const authed = !!(authToken && currentUser);

      // Signed out: stay on the page and ask them to sign in (HostSignInGate),
      // rather than bouncing them home with no explanation.
      if (!authed) {
        setIsAuthenticated(false);
        setIsCheckingAuth(false);
        return;
      }

      setIsAuthenticated(true);

      // ?start=1 — skip the welcome screen and go straight to step 1 (fresh listing)
      const startFresh = searchParams?.get("start") === "1";
      if (startFresh) {
        // Clear any stale draft session so we don't accidentally resume
        sessionStorage.removeItem(SESSION_KEY_PROPERTY_ID);
        sessionStorage.removeItem(SESSION_KEY_STEP);
        setCurrentStep(1);
        setIsCheckingAuth(false);
        return;
      }

      // Priority 1: sessionStorage (fastest — survives refresh)
      const savedId = sessionStorage.getItem(SESSION_KEY_PROPERTY_ID);
      const savedStep = sessionStorage.getItem(SESSION_KEY_STEP);
      if (savedId) {
        // Re-fetch draft details so all form fields are pre-filled on back navigation.
        // If the token is stale (401) getDraftDetails returns null — clear the dead session
        // and fall through to a fresh start rather than showing an error.
        try {
          const details = await hostPropertyUseCase.getDraftDetails(savedId);
          if (details) {
            setFormData((prev) => ({ ...prev, ...details }));
            setDraftPropertyId(savedId);
            setCurrentStep(savedStep ? parseInt(savedStep, 10) : 1);
            setIsCheckingAuth(false);
            return;
          }
        } catch {
          // Non-fatal
        }
        // Draft no longer accessible — clear stale session and start fresh
        sessionStorage.removeItem(SESSION_KEY_PROPERTY_ID);
        sessionStorage.removeItem(SESSION_KEY_STEP);
        setCurrentStep(1);
        setIsCheckingAuth(false);
        return;
      }

      // Priority 2: ?draftId= query param (from dashboard "Continue" button)
      const draftIdParam = searchParams?.get("draftId");
      if (draftIdParam) {
        sessionStorage.setItem(SESSION_KEY_PROPERTY_ID, draftIdParam);

        try {
          const [details, resume] = await Promise.all([
            hostPropertyUseCase.getDraftDetails(draftIdParam),
            hostPropertyUseCase.tryResumeDraft(),
          ]);

          if (details) {
            setFormData((prev) => ({ ...prev, ...details }));
            setDraftPropertyId(draftIdParam);
          }
          const step = resume?.currentStep ?? 1;
          setCurrentStep(step);
          sessionStorage.setItem(SESSION_KEY_STEP, String(step));
        } catch {
          setCurrentStep(1);
        }
        setIsCheckingAuth(false);
        return;
      }

      // Priority 3: server-side resume (cross-device / first load after close).
      // tryResumeDraft returns null on 401 — never throws, so no error surfaces here.
      try {
        const resume = await hostPropertyUseCase.tryResumeDraft();
        if (resume) {
          setDraftPropertyId(resume.propertyId);
          sessionStorage.setItem(SESSION_KEY_PROPERTY_ID, resume.propertyId);
          setCurrentStep(resume.currentStep);
          sessionStorage.setItem(SESSION_KEY_STEP, String(resume.currentStep));
        }
      } catch {
        // No draft — fresh start from welcome screen
      }

      setIsCheckingAuth(false);
    };

    checkAuth();
  }, [router, hostPropertyUseCase, searchParams]);

  // Keep sessionStorage in sync with currentStep
  useEffect(() => {
    if (currentStep > 0 && draftPropertyId) {
      sessionStorage.setItem(SESSION_KEY_STEP, String(currentStep));
    }
  }, [currentStep, draftPropertyId]);

  const storeDraftId = (id: string) => {
    setDraftPropertyId(id);
    sessionStorage.setItem(SESSION_KEY_PROPERTY_ID, id);
  };

  const clearDraftSession = () => {
    sessionStorage.removeItem(SESSION_KEY_PROPERTY_ID);
    sessionStorage.removeItem(SESSION_KEY_STEP);
  };

  // Property onboarding endpoints are host-only. A guest (e.g. a fresh Google
  // sign-up) must be elevated before the first onboarding call. `becomeHost`
  // updates the role AND reissues a host-scoped token (the role lives in the
  // JWT), then persists it so subsequent host requests are authorized.
  const ensureHostRole = useCallback(async () => {
    const rawUser = getCookie(COOKIE_KEYS.AUTH_USER);
    let role: string | undefined;
    if (rawUser) {
      try {
        role = (JSON.parse(rawUser) as { role?: string }).role;
      } catch {
        // Malformed cookie — fall through and elevate.
      }
    }
    if (role === "host") return;
    await authUseCase.becomeHost();
  }, [authUseCase]);

  const handlePrimaryAction = useCallback(async () => {
    setSubmitError(null);

    // ── Step 1: Create or update Draft ───────────────────────────────────────
    if (currentStep === 1) {
      setIsPublishing(true);
      try {
        await ensureHostRole();
        const { propertyId } = await hostPropertyUseCase.stepCreateDraft({
          title: formData.title,
          description: formData.description,
          propertyType: formData.propertyType,
          // Pass existing draft ID so the backend updates instead of creating
          propertyId: draftPropertyId ?? undefined,
        });
        storeDraftId(propertyId);
        setCurrentStep(2);
      } catch (err) {
        if (
          err instanceof Error &&
          (err.message === "PROPERTY_NOT_IN_DRAFT_STATUS" ||
            (err as Error & { code?: string }).code ===
              "PROPERTY_NOT_IN_DRAFT_STATUS")
        ) {
          // Draft was already published — clear session and send host to dashboard
          clearDraftSession();
          router.replace("/dashboard/host");
          return;
        }
        setSubmitError(
          err instanceof Error
            ? err.message
            : "Could not save your property details. Try again.",
        );
      } finally {
        setIsPublishing(false);
      }
      return;
    }

    // Guard: steps 2–5 require a draftPropertyId
    if (!draftPropertyId) {
      setSubmitError(
        "We lost track of this draft. Go back to step 1 and save it again.",
      );
      return;
    }

    // ── Steps 2–4: save that step's fields, then advance ─────────────────────
    const midStepSaves: Record<number, [() => Promise<unknown>, string]> = {
      2: [
        () => hostPropertyUseCase.stepSaveLocation(draftPropertyId, formData),
        "Could not save the address. Check it and try again.",
      ],
      3: [
        () => hostPropertyUseCase.stepSavePricing(draftPropertyId, formData),
        "Could not save pricing. Check it and try again.",
      ],
      4: [
        () => hostPropertyUseCase.stepSaveAmenities(draftPropertyId, formData),
        "Could not save amenities. Try again.",
      ],
    };
    const midStep = midStepSaves[currentStep];
    if (midStep) {
      const [save, fallback] = midStep;
      setIsPublishing(true);
      try {
        await save();
        setCurrentStep(currentStep + 1);
      } catch (err) {
        setSubmitError(err instanceof Error ? err.message : fallback);
      } finally {
        setIsPublishing(false);
      }
      return;
    }

    // ── Step 5: Save Photos then Publish ─────────────────────────────────────
    if (currentStep === 5) {
      const images = buildOrderedPhotos(
        formData.images ?? [],
        completedImages,
        MAX_IMAGES,
      );
      if (!images.length) {
        setSubmitError("Add at least one photo before publishing.");
        return;
      }
      setIsPublishing(true);
      try {
        await hostPropertyUseCase.stepSavePhotos(draftPropertyId, images);
        await hostPropertyUseCase.stepPublish(draftPropertyId);

        clearDraftSession();
        router.push("/dashboard/host/overview");
      } catch (err) {
        setSubmitError(
          err instanceof Error ? err.message : "Could not publish listing.",
        );
      } finally {
        setIsPublishing(false);
      }
      return;
    }
  }, [
    completedImages,
    currentStep,
    draftPropertyId,
    ensureHostRole,
    formData,
    hostPropertyUseCase,
    router,
  ]);

  return {
    isCheckingAuth,
    isAuthenticated,
    currentStep,
    setCurrentStep,
    isPublishing,
    submitError,
    formData,
    setFormData,
    draftPropertyId,
    handlePrimaryAction,
  };
}
