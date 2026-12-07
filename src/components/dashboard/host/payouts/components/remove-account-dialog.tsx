"use client";

import { Modal } from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import type { IPayoutAccount } from "@/domain/interfaces";
import { Landmark } from "lucide-react";
import { useState } from "react";
import { PrimaryRemoval } from "./primary-removal";

interface RemoveAccountDialogProps {
  /** The account pending removal, or `null` when the dialog is closed. */
  account: IPayoutAccount | null;
  /** Every linked account; needed to pick a replacement when removing the primary. */
  accounts: IPayoutAccount[];
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  /** Promote `newPrimaryId`, then remove the pending (primary) account. */
  onReplaceAndRemove: (newPrimaryId: string) => void;
  onAddAccount: () => void;
}

/**
 * Confirmation before removing a payout account. A non-primary account gets a
 * plain confirm; the primary account goes through {@link PrimaryRemoval}, since
 * payouts always need a verified primary to go to. The API refuses removal
 * while a payout to the account is still in flight.
 */
export function RemoveAccountDialog({
  account,
  accounts,
  onOpenChange,
  onConfirm,
  onReplaceAndRemove,
  onAddAccount,
}: RemoveAccountDialogProps) {
  // Keep the last account on screen while the dialog fades out, so closing
  // doesn't flash the other variant's content (React's "adjust state on prop
  // change" pattern, set during render).
  const [shown, setShown] = useState(account);
  if (account && account !== shown) setShown(account);

  return (
    <Modal
      open={account !== null}
      onOpenChange={onOpenChange}
      className="max-w-md"
    >
      {shown?.isPrimary ? (
        <PrimaryRemoval
          key={shown.id}
          account={shown}
          accounts={accounts}
          onCancel={() => onOpenChange(false)}
          onReplaceAndRemove={onReplaceAndRemove}
          onAddAccount={onAddAccount}
        />
      ) : (
        <>
          <Modal.Header>Remove this bank account?</Modal.Header>

          <Modal.Body className="pt-0 pb-0">
            {shown && (
              <div className="flex items-center gap-3 rounded-[16px] bg-background-muted p-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-foreground">
                  <Landmark className="size-5" strokeWidth={1.75} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium text-foreground">
                    {shown.bankName}
                  </p>
                  <p className="text-[13px] text-muted-foreground tabular-nums">
                    {shown.accountType} •••• {shown.last4}
                  </p>
                </div>
              </div>
            )}
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              To use it again later, you&apos;ll need to add it and have it
              verified again.
            </p>
          </Modal.Body>

          <Modal.Footer className="flex-col-reverse gap-2 border-t-0 pt-6 pb-6 sm:flex-row">
            <Button
              variant="outline"
              className="h-11 w-full rounded-xl px-5 sm:w-auto"
              onClick={() => onOpenChange(false)}
            >
              Keep account
            </Button>
            <Button
              variant="destructive"
              className="h-11 w-full rounded-xl px-5 sm:w-auto"
              onClick={onConfirm}
            >
              Remove account
            </Button>
          </Modal.Footer>
        </>
      )}
    </Modal>
  );
}
