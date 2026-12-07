"use client";

import { Modal } from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import type { IPayoutAccount } from "@/domain/interfaces";

interface RemoveAccountDialogProps {
  /** The account pending removal, or `null` when the dialog is closed. */
  account: IPayoutAccount | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

/**
 * Confirmation before removing a payout account. The API refuses removal while
 * a payout to the account is still in flight, so confirming here is safe.
 */
export function RemoveAccountDialog({ account, onOpenChange, onConfirm }: RemoveAccountDialogProps) {
  return (
    <Modal open={account !== null} onOpenChange={onOpenChange} className="max-w-md">
      <Modal.Header>
        Remove {account ? `${account.bankName} •••• ${account.last4}` : "this account"}?
      </Modal.Header>

      <Modal.Body className="pt-0">
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          {account?.isPrimary
            ? "This is your primary account. If you have another linked account, it becomes primary and your payouts go there."
            : "To use it again later, you'll need to add it and have it verified again."}
        </p>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="outline" className="h-11 rounded-xl px-5" onClick={() => onOpenChange(false)}>
          Keep account
        </Button>
        <Button variant="destructive" className="h-11 rounded-xl px-5" onClick={onConfirm}>
          Remove
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
