"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Landmark } from "lucide-react";
import {
  isValidAccountNumber,
  isValidIfsc,
  type PayoutMethodForm,
  type PayoutWizardStep,
} from "../hooks/use-add-payout-method";
import { Field, INPUT_CLASS, SecurityNote } from "./payout-form-parts";

interface WizardStepsProps {
  step: PayoutWizardStep;
  form: PayoutMethodForm;
  setField: <K extends keyof PayoutMethodForm>(key: K, value: PayoutMethodForm[K]) => void;
  /** Return to the details step from the review. */
  onEdit: () => void;
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="truncate text-right text-[15px] font-medium text-foreground tabular-nums">
        {value || "Not added"}
      </dd>
    </div>
  );
}

/** Body for the current step of the India bank payout flow: details, then review. */
export function WizardSteps({ step, form, setField, onEdit }: WizardStepsProps) {
  if (step === "REVIEW") {
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3 rounded-[16px] bg-background-muted p-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-foreground">
            <Landmark className="size-5" strokeWidth={1.75} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-medium text-foreground">{form.bankName || "Bank account"}</p>
            <p className="truncate text-[13px] text-muted-foreground">{form.accountHolder}</p>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="shrink-0 rounded-md text-sm font-medium text-foreground underline underline-offset-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Edit details
          </button>
        </div>

        <dl className="divide-y divide-border">
          <ReviewRow label="Account holder" value={form.accountHolder.trim()} />
          <ReviewRow label="Bank" value={form.bankName.trim()} />
          <ReviewRow
            label="Account number"
            value={form.accountNumber ? `•••• ${form.accountNumber.slice(-4)}` : ""}
          />
          <ReviewRow label="IFSC" value={form.ifsc.toUpperCase()} />
          <ReviewRow label="Paid in" value="INR, by bank transfer" />
        </dl>

        <SecurityNote />
      </div>
    );
  }

  const accountError =
    form.accountNumber.length > 0 && !isValidAccountNumber(form.accountNumber)
      ? "Account numbers are 9 to 18 digits."
      : null;
  const confirmError =
    form.confirmAccountNumber.length > 0 && form.accountNumber.trim() !== form.confirmAccountNumber.trim()
      ? "This doesn't match the number above."
      : null;
  const ifscError =
    form.ifsc.length > 0 && !isValidIfsc(form.ifsc)
      ? "IFSC codes are 4 letters, a 0, then 6 letters or digits, like CNRB0000063."
      : null;
  const digitsOnly = (v: string) => v.replace(/\D/g, "").slice(0, 18);

  return (
    <div className="space-y-5">
      <Field id="payout-holder" label="Account holder name">
        <Input
          id="payout-holder"
          value={form.accountHolder}
          onChange={(e) => setField("accountHolder", e.target.value)}
          placeholder="As it appears on your passbook"
          autoComplete="name"
          className={INPUT_CLASS}
        />
      </Field>

      <Field id="payout-bank" label="Bank name">
        <Input
          id="payout-bank"
          value={form.bankName}
          onChange={(e) => setField("bankName", e.target.value)}
          placeholder="e.g. HDFC Bank"
          className={INPUT_CLASS}
        />
      </Field>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
        <Field id="payout-account" label="Account number" error={accountError}>
          <Input
            id="payout-account"
            value={form.accountNumber}
            onChange={(e) => setField("accountNumber", digitsOnly(e.target.value))}
            placeholder="9 to 18 digits"
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={Boolean(accountError)}
            aria-describedby={accountError ? "payout-account-note" : undefined}
            className={cn(INPUT_CLASS, "tabular-nums")}
          />
        </Field>

        <Field id="payout-account-confirm" label="Re-enter account number" error={confirmError}>
          <Input
            id="payout-account-confirm"
            value={form.confirmAccountNumber}
            onChange={(e) => setField("confirmAccountNumber", digitsOnly(e.target.value))}
            placeholder="Type it again"
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={Boolean(confirmError)}
            aria-describedby={confirmError ? "payout-account-confirm-note" : undefined}
            className={cn(INPUT_CLASS, "tabular-nums")}
          />
        </Field>
      </div>

      <Field
        id="payout-ifsc"
        label="IFSC code"
        error={ifscError}
        hint="The 11-character code printed on your cheque book or passbook."
      >
        <Input
          id="payout-ifsc"
          value={form.ifsc}
          onChange={(e) => setField("ifsc", e.target.value.toUpperCase().replace(/\s/g, "").slice(0, 11))}
          placeholder="e.g. HDFC0001234"
          maxLength={11}
          autoComplete="off"
          aria-invalid={Boolean(ifscError)}
          aria-describedby="payout-ifsc-note"
          className={cn(INPUT_CLASS, "tracking-wide uppercase placeholder:normal-case placeholder:tracking-normal")}
        />
      </Field>

      <SecurityNote />
    </div>
  );
}
