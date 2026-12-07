"use client";

import { GUEST_PRIMARY_BUTTON_CLASS } from "@/components/dashboard/guest/guest-page-parts";
import { Modal } from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { IPayoutAccount } from "@/domain/interfaces";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { useState } from "react";

interface PrimaryRemovalProps {
  /** The primary account the host wants to remove. */
  account: IPayoutAccount;
  /** Every linked account, including `account`. */
  accounts: IPayoutAccount[];
  onCancel: () => void;
  /** Promote `newPrimaryId`, then remove `account`. */
  onReplaceAndRemove: (newPrimaryId: string) => void;
  onAddAccount: () => void;
}

const FOOTER_CLASS = "flex-col-reverse gap-2 border-t-0 pt-6 pb-6 sm:flex-row";
const SECONDARY_CLASS = "h-11 w-full rounded-xl px-5 sm:w-auto";

const label = (a: IPayoutAccount) => `${a.bankName} •••• ${a.last4}`;

/**
 * The primary account can't simply be removed: payouts always need a verified
 * account to go to. So the dialog either asks the host to pick the new primary
 * (then promotes it and removes the old one), or explains what's needed first:
 * add another account, or wait for one to be verified.
 */
export function PrimaryRemoval({ account, accounts, onCancel, onReplaceAndRemove, onAddAccount }: PrimaryRemovalProps) {
  const others = accounts.filter((a) => a.id !== account.id);
  const verified = others.filter((a) => a.beneficiaryStatus === "verified");
  const [choice, setChoice] = useState(verified[0]?.id ?? "");

  const addButton = (
    <Button onClick={onAddAccount} className={`${GUEST_PRIMARY_BUTTON_CLASS} w-full sm:w-auto`}>
      <Plus className="size-4" aria-hidden />
      Add bank account
    </Button>
  );

  if (verified.length > 0) {
    return (
      <>
        <Modal.Header>Choose a new primary account</Modal.Header>
        <Modal.Body className="pt-0 pb-0">
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            {label(account)} is your primary account, so pick where payouts should go instead. We&apos;ll make
            that account primary, then remove this one.
          </p>
          <RadioGroup value={choice} onValueChange={setChoice} className="mt-5 gap-2" aria-label="New primary account">
            {verified.map((a) => (
              <label
                key={a.id}
                htmlFor={`new-primary-${a.id}`}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-[16px] border p-3.5 transition-colors",
                  choice === a.id ? "border-primary bg-background-muted" : "border-border hover:bg-background-muted",
                )}
              >
                <RadioGroupItem id={`new-primary-${a.id}`} value={a.id} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium text-foreground">{a.bankName}</span>
                  <span className="block text-[13px] text-muted-foreground tabular-nums">
                    {a.accountType} •••• {a.last4}
                  </span>
                </span>
              </label>
            ))}
          </RadioGroup>
        </Modal.Body>
        <Modal.Footer className={FOOTER_CLASS}>
          <Button variant="outline" className={SECONDARY_CLASS} onClick={onCancel}>
            Keep account
          </Button>
          <Button
            variant="destructive"
            className="h-11 w-full rounded-xl px-5 sm:w-auto"
            disabled={!choice}
            onClick={() => onReplaceAndRemove(choice)}
          >
            Switch and remove
          </Button>
        </Modal.Footer>
      </>
    );
  }

  const waiting = others.filter((a) => a.beneficiaryStatus === "initiated");

  return (
    <>
      <Modal.Header>{others.length === 0 ? "Add another account first" : "No other verified account yet"}</Modal.Header>
      <Modal.Body className="pt-0 pb-0">
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          {others.length === 0
            ? `${label(account)} is the only account your payouts can go to. Add a new bank account, make it primary once it's verified, then remove this one.`
            : waiting.length > 0
              ? `Payouts can only go to a verified account. Once ${waiting.map(label).join(" or ")} is verified, usually within a few minutes, make it primary and then remove this one.`
              : "Payouts can only go to a verified account, and none of your other accounts could be verified. Add a new bank account, make it primary once it's verified, then remove this one."}
        </p>
      </Modal.Body>
      <Modal.Footer className={FOOTER_CLASS}>
        <Button variant="outline" className={SECONDARY_CLASS} onClick={onCancel}>
          {waiting.length > 0 ? "Got it" : "Cancel"}
        </Button>
        {waiting.length === 0 && addButton}
      </Modal.Footer>
    </>
  );
}
