"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { HostSignInGate } from "./host-sign-in-gate";
import {
  AmenitiesStep,
  LocationStep,
  PhotosStep,
  PricingStep,
  PropertyDetailsStep,
  WelcomeStep,
} from "./steps";
import { useHostOnboarding } from "./use-host-onboarding";
import { WizardShell } from "./wizard-shell";

/**
 * /become-host — the listing wizard. Welcome screen (step 0), then five steps
 * that each save the draft to the API. Signed-out visitors get the sign-in gate.
 */
export function BecomeAHostTemplate() {
  const router = useRouter();
  const wizard = useHostOnboarding();
  const { currentStep, formData, setFormData } = wizard;

  // Steps save on "Next", so a saved draft is waiting in Listings to resume.
  const handleExit = () => {
    if (wizard.draftPropertyId) router.push("/dashboard/host/listings");
    else if (window.history.length > 1) router.back();
    else router.push("/");
  };

  if (wizard.isCheckingAuth) {
    return (
      <div
        role="status"
        className="flex h-dvh w-full flex-col items-center justify-center gap-4 bg-background"
      >
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
        <p className="text-[15px] text-muted-foreground">
          Getting your listing ready…
        </p>
      </div>
    );
  }

  if (!wizard.isAuthenticated) return <HostSignInGate />;

  if (currentStep === 0) {
    return (
      <WelcomeStep
        onStart={() => wizard.setCurrentStep(1)}
        onExit={handleExit}
      />
    );
  }

  const stepProps = { formData, setFormData };
  const stepBody = {
    1: <PropertyDetailsStep {...stepProps} />,
    2: <LocationStep {...stepProps} />,
    3: <PricingStep {...stepProps} />,
    4: <AmenitiesStep {...stepProps} />,
    5: <PhotosStep {...stepProps} />,
  }[currentStep];

  return (
    <WizardShell
      currentStep={currentStep}
      isBusy={wizard.isPublishing}
      error={wizard.submitError}
      onBack={() => wizard.setCurrentStep(currentStep - 1)}
      onNext={() => void wizard.handlePrimaryAction()}
      onExit={handleExit}
    >
      {stepBody}
    </WizardShell>
  );
}
