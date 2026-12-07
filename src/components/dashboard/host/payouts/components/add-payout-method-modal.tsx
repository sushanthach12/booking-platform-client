"use client";

import { GUEST_PRIMARY_BUTTON_CLASS } from "@/components/dashboard/guest/guest-page-parts";
import { Modal } from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import { getPayoutUseCase } from "@/domain/di";
import { toastSuccess } from "@/lib/utils/toast";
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
 * {@link getPayoutUseCase}; on success the parent is notified to refetch and
 * the modal closes. The re-entered account number is UI-only and never sent.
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
      toastSuccess("Bank account added. We're verifying it now.");
      onAdded?.();
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "We couldn't add this account. Check the details and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      className="max-h-[90vh] max-w-lg"
    >
      <Modal.Header className="shrink-0 pb-0">
        {isLastStep ? "Check your details" : "Add a bank account"}
      </Modal.Header>
      <p className="shrink-0 px-6 pt-1 text-sm text-muted-foreground">
        {isLastStep
          ? "Payouts go to this account once your bank confirms it."
          : "The Indian bank account your earnings should be paid into."}
      </p>

      {/* Scrollable body so a tall step never forces the modal to full height. */}
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-5">
        <WizardSteps step={step} form={form} setField={setField} />
      </div>

      {error && (
        <p className="shrink-0 px-6 pt-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <div className="flex shrink-0 gap-3 border-t border-border px-6 py-4">
        {!isFirstStep && (
          <Button
            variant="outline"
            className="h-11 flex-1 rounded-xl"
            onClick={back}
            disabled={submitting}
          >
            Back
          </Button>
        )}
        <Button
          className={`${GUEST_PRIMARY_BUTTON_CLASS} flex-1`}
          onClick={handlePrimary}
          disabled={!isStepValid || submitting}
        >
          {isLastStep ? (submitting ? "Adding account…" : "Add account") : "Review details"}
        </Button>
      </div>
    </Modal>
  );
}
