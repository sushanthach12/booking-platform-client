"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Landmark, Lock } from "lucide-react";
import {
  PAYOUT_COUNTRY,
  PAYOUT_CURRENCY,
  isValidAccountNumber,
  isValidIfsc,
  type PayoutMethodForm,
  type PayoutWizardStep,
} from "../hooks/use-add-payout-method";

interface WizardStepsProps {
  step: PayoutWizardStep;
  form: PayoutMethodForm;
  setField: <K extends keyof PayoutMethodForm>(
    key: K,
    value: PayoutMethodForm[K],
  ) => void;
}

function Field({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-1.5">{children}</div>;
}

function SecurityNote() {
  return (
    <p className="flex items-start gap-2 text-[13px] leading-relaxed text-muted-foreground">
      <Lock className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
      Your account number is encrypted. We only ever show its last four digits.
    </p>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value || "Not added"}</span>
    </div>
  );
}

/** Renders the body for the currently active step (India bank payout). */
export function WizardSteps({ step, form, setField }: WizardStepsProps) {
  const accountMismatch =
    form.confirmAccountNumber.length > 0 &&
    form.accountNumber.trim() !== form.confirmAccountNumber.trim();
  const accountInvalid =
    form.accountNumber.length > 0 && !isValidAccountNumber(form.accountNumber);
  const ifscInvalid = form.ifsc.length > 0 && !isValidIfsc(form.ifsc);

  switch (step) {
    case "DETAILS":
      return (
        <div className="space-y-4">
          <p className="rounded-xl bg-background-muted px-3.5 py-2.5 text-sm text-foreground">
            Bank transfer in {PAYOUT_CURRENCY} (Indian rupees), {PAYOUT_COUNTRY}
          </p>

          <Field>
            <Label htmlFor="payout-holder">Account holder name</Label>
            <Input
              id="payout-holder"
              value={form.accountHolder}
              onChange={(e) => setField("accountHolder", e.target.value)}
              placeholder="As it appears on your passbook"
              autoComplete="name"
            />
          </Field>

          <Field>
            <Label htmlFor="payout-bank">Bank name</Label>
            <Input
              id="payout-bank"
              value={form.bankName}
              onChange={(e) => setField("bankName", e.target.value)}
              placeholder="e.g. HDFC Bank"
            />
          </Field>

          <Field>
            <Label htmlFor="payout-account">Account number</Label>
            <Input
              id="payout-account"
              value={form.accountNumber}
              onChange={(e) =>
                setField(
                  "accountNumber",
                  e.target.value.replace(/\D/g, "").slice(0, 18),
                )
              }
              placeholder="9 to 18 digits"
              inputMode="numeric"
              aria-invalid={accountInvalid}
            />
            {accountInvalid && (
              <p className="text-xs text-destructive">
                Account numbers are 9 to 18 digits. Check the number on your passbook.
              </p>
            )}
          </Field>

          <Field>
            <Label htmlFor="payout-account-confirm">Re-enter account number</Label>
            <Input
              id="payout-account-confirm"
              value={form.confirmAccountNumber}
              onChange={(e) =>
                setField(
                  "confirmAccountNumber",
                  e.target.value.replace(/\D/g, "").slice(0, 18),
                )
              }
              placeholder="Type it again to confirm"
              inputMode="numeric"
              aria-invalid={accountMismatch}
            />
            {accountMismatch && (
              <p className="text-xs text-destructive">
                These don&apos;t match. Check both numbers.
              </p>
            )}
          </Field>

          <Field>
            <Label htmlFor="payout-ifsc">IFSC code</Label>
            <Input
              id="payout-ifsc"
              value={form.ifsc}
              onChange={(e) =>
                setField(
                  "ifsc",
                  e.target.value.toUpperCase().replace(/\s/g, "").slice(0, 11),
                )
              }
              placeholder="e.g. HDFC0001234"
              maxLength={11}
              className="tracking-wide not-placeholder-shown:uppercase"
              aria-invalid={ifscInvalid}
            />
            {ifscInvalid ? (
              <p className="text-xs text-destructive">
                IFSC codes are 11 characters: 4 letters, a 0, then 6 letters or
                digits, like CNRB0000063.
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                The 11-character code printed on your cheque book or passbook.
              </p>
            )}
          </Field>

          <SecurityNote />
        </div>
      );

    case "REVIEW":
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl bg-background-muted px-4 py-3.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-card text-foreground">
              <Landmark className="size-5" strokeWidth={1.75} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">
                {form.bankName || "Bank account"}
              </p>
              <p className="truncate text-[13px] text-muted-foreground">{form.accountHolder}</p>
            </div>
          </div>
          <div className="divide-y divide-border rounded-xl border border-border px-4">
            <ReviewRow label="Region" value={PAYOUT_COUNTRY} />
            <ReviewRow label="Currency" value={PAYOUT_CURRENCY} />
            <ReviewRow label="Account holder" value={form.accountHolder} />
            <ReviewRow label="Bank" value={form.bankName} />
            <ReviewRow
              label="Account"
              value={
                form.accountNumber ? `•••• ${form.accountNumber.slice(-4)}` : ""
              }
            />
            <ReviewRow label="IFSC" value={form.ifsc} />
          </div>
          <SecurityNote />
        </div>
      );

    default:
      return null;
  }
}
