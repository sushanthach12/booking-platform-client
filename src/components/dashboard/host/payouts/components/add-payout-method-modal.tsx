"use client";

import { GUEST_PRIMARY_BUTTON_CLASS } from "@/components/dashboard/guest/guest-page-parts";
import { Modal } from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import { getPayoutUseCase } from "@/domain/di";
import { toastSuccess } from "@/lib/utils/toast";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useAddPayoutMethod } from "../hooks/use-add-payout-method";
import { WizardSteps } from "./wizard-steps";

interface AddPayoutMethodModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after a method is successfully added so the parent can refetch. */
  onAdded?: () => void;
}

/**
 * India-only "Add payout method" flow: collect bank account + IFSC details,
 * then review. Owns navigation/footer; delegates form state to
 * {@link useAddPayoutMethod} and step bodies to {@link WizardSteps}. Built on
 * the shared {@link Modal} primitive.
 *
 * On the final step the bank details are persisted via
 * {@link getPayoutUseCase}. The backend registers the beneficiary with
 * Cashfree inside that request (422 if rejected), so a successful add is
 * immediately usable; the parent is notified to refetch and the modal closes. The re-entered account number is UI-only and never sent.
 */
export function AddPayoutMethodModal({
  open,
  onOpenChange,
  onAdded,
}: AddPayoutMethodModalProps) {
  const {
    step,
    form,
    setField,
    isStepValid,
    isFirstStep,
    isLastStep,
    submitting,
    setSubmitting,
    next,
    back,
    reset,
  } = useAddPayoutMethod();

  const [error, setError] = useState<string | null>(null);

  // Reset the flow (and any prior error) whenever it is reopened.
  useEffect(() => {
    if (open) {
      reset();
      setError(null);
    }
  }, [open, reset]);

  const handlePrimary = async () => {
    if (!isLastStep) {
      next();
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await getPayoutUseCase().addAccount({
        accountHolder: form.accountHolder.trim(),
        bankName: form.bankName.trim(),
        accountNumber: form.accountNumber.trim(),
        ifsc: form.ifsc.trim().toUpperCase(),
      });
      toastSuccess("Bank account added. Payouts can go to it now.");
      onAdded?.();
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't add this account. Check the details and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      className="max-w-lg"
      description="Add the Indian bank account your payouts should go to."
    >
      <div className="shrink-0 px-6 pt-6 pr-16">
        <Modal.Header className="p-0">
          {isLastStep ? "Check your details" : "Add a bank account"}
        </Modal.Header>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {isLastStep
            ? "We'll check these details with your bank when you add the account. It only takes a moment."
            : "The Indian bank account your earnings are paid into, by bank transfer in INR."}
        </p>
        <div
          className="mt-5 grid grid-cols-2 gap-1.5"
          role="progressbar"
          aria-label={`Step ${isLastStep ? 2 : 1} of 2`}
          aria-valuemin={1}
          aria-valuemax={2}
          aria-valuenow={isLastStep ? 2 : 1}
        >
          <span className="h-1 rounded-full bg-primary" />
          <span
            className={`h-1 rounded-full transition-colors duration-300 ${isLastStep ? "bg-primary" : "bg-border"}`}
          />
        </div>
      </div>

      {/* Scrollable body so a tall step never forces the modal past the viewport. */}
      <Modal.Body className="pt-6">
        <WizardSteps
          step={step}
          form={form}
          setField={setField}
          onEdit={back}
        />
        {error && (
          <p
            className="mt-5 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}
      </Modal.Body>

      <Modal.Footer className="flex-col-reverse gap-2 sm:flex-row">
        <Button
          variant="outline"
          className="h-11 w-full rounded-xl px-5 sm:w-auto"
          onClick={isFirstStep ? () => onOpenChange(false) : back}
          disabled={submitting}
        >
          {isFirstStep ? "Cancel" : "Back"}
        </Button>
        <Button
          className={`${GUEST_PRIMARY_BUTTON_CLASS} w-full sm:w-auto`}
          onClick={handlePrimary}
          disabled={!isStepValid || submitting}
        >
          {submitting && (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          )}
          {isLastStep
            ? submitting
              ? "Checking with your bank…"
              : "Add account"
            : "Review details"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
