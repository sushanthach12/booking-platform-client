"use client";

import { Modal } from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import type { IPayoutAccount } from "@/domain/interfaces";
import { Landmark, Star } from "lucide-react";

interface RemoveAccountDialogProps {
  /** The account pending removal, or `null` when the dialog is closed. */
  account: IPayoutAccount | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

/**
 * Confirmation before removing a payout account: names the account in a small
 * card, then says what changes. The API refuses removal while a payout to the
 * account is still in flight, so confirming here is safe.
 */
export function RemoveAccountDialog({ account, onOpenChange, onConfirm }: RemoveAccountDialogProps) {
  return (
    <Modal open={account !== null} onOpenChange={onOpenChange} className="max-w-md">
      <Modal.Header>Remove this bank account?</Modal.Header>

      <Modal.Body className="pt-0 pb-0">
        {account && (
          <div className="flex items-center gap-3 rounded-[16px] bg-background-muted p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-foreground">
              <Landmark className="size-5" strokeWidth={1.75} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium text-foreground">{account.bankName}</p>
              <p className="text-[13px] text-muted-foreground tabular-nums">
                {account.accountType} •••• {account.last4}
              </p>
            </div>
            {account.isPrimary && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
                <Star className="size-3 fill-warm-accent text-warm-accent" aria-hidden />
                Primary
              </span>
            )}
          </div>
        )}
        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
          {account?.isPrimary
            ? "If you have another linked account, it becomes primary and your payouts go there."
            : "To use it again later, you'll need to add it and have it verified again."}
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
        <Button variant="destructive" className="h-11 w-full rounded-xl px-5 sm:w-auto" onClick={onConfirm}>
          Remove account
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
