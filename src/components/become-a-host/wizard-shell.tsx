"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight, Loader2 } from "lucide-react";
import AppLogo from "../shared/app-logo";
import { WIZARD_STEPS } from "./wizard-steps";

interface WizardShellProps {
  /** 1-based step number (1–5). */
  currentStep: number;
  isBusy: boolean;
  error: string | null;
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
  children: React.ReactNode;
}

/**
 * Chrome around listing steps 1–5: logo and Exit, segmented progress, the
 * step body, and a fixed footer with Back and the save-and-continue action.
 */
export function WizardShell({
  currentStep,
  isBusy,
  error,
  onBack,
  onNext,
  onExit,
  children,
}: WizardShellProps) {
  const total = WIZARD_STEPS.length;
  const isLast = currentStep === total;
  const nextLabel = isLast
    ? isBusy
      ? "Publishing…"
      : "Publish listing"
    : isBusy
      ? "Saving…"
      : "Next";

  return (
    <div className="flex h-dvh w-full flex-col bg-background">
      <WizardHeader onExit={onExit} exitLabel="Exit" />

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-6 pt-6 pb-36 md:px-8 md:pt-10">
          <div className="mb-10">
            <p className="mb-3 flex items-baseline justify-between gap-4 text-sm">
              <span className="font-medium text-foreground">
                {WIZARD_STEPS[currentStep - 1]}
              </span>
              <span className="tabular-nums text-muted-foreground">
                Step {currentStep} of {total}
              </span>
            </p>
            <div
              role="progressbar"
              aria-label="Listing progress"
              aria-valuemin={1}
              aria-valuemax={total}
              aria-valuenow={currentStep}
              className="flex gap-1.5"
            >
              {WIZARD_STEPS.map((title, i) => (
                <span
                  key={title}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-colors duration-500",
                    i < currentStep ? "bg-primary" : "bg-muted",
                  )}
                />
              ))}
            </div>
          </div>

          {children}
        </div>
      </main>

      <footer className="fixed inset-x-0 bottom-0 border-t border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-6 py-4 md:px-8">
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              disabled={currentStep === 1 || isBusy}
              className="min-h-11 rounded-lg px-1 text-base font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary disabled:pointer-events-none disabled:text-muted-foreground/50 disabled:no-underline"
            >
              Back
            </button>
            <Button
              type="button"
              onClick={onNext}
              disabled={isBusy}
              aria-busy={isBusy}
              className="h-12 min-w-36 rounded-xl px-7 text-base font-semibold hover:bg-primary-dark"
            >
              {isBusy && (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              )}
              {nextLabel}
              {!isLast && !isBusy && (
                <ArrowRight className="size-4" aria-hidden />
              )}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** Top bar shared by the welcome screen and the steps. */
export function WizardHeader({
  onExit,
  exitLabel,
}: {
  onExit: () => void;
  exitLabel: string;
}) {
  return (
    <header className="shrink-0 border-b border-border bg-background">
      <div className="flex h-16 items-center justify-between px-6 lg:px-12">
        <AppLogo />
        <Button
          type="button"
          variant="outline"
          onClick={onExit}
          className="h-10 rounded-xl px-4 text-sm font-medium"
        >
          {exitLabel}
        </Button>
      </div>
    </header>
  );
}
