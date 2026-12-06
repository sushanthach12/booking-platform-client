"use client";

import { Modal } from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import { GuestSelectorContent } from "../guest-selector-content";
import type { GuestCount } from "../types";

interface GuestSelectorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: GuestCount;
  onChange: (value: GuestCount) => void;
  onSave: () => void;
  maxGuests?: number;
}

/** Change the party size from checkout. */
export function GuestSelectorModal({
  open,
  onOpenChange,
  value,
  onChange,
  onSave,
  maxGuests = 16,
}: GuestSelectorModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} className="max-w-[440px]">
      <Modal.Header>Guests</Modal.Header>
      <Modal.Body className="pb-4">
        <GuestSelectorContent
          value={value}
          onChange={onChange}
          maxGuests={maxGuests}
        />
      </Modal.Body>
      <Modal.Footer>
        <Button
          variant="ghost"
          className="h-11 rounded-[14px] px-5 text-[15px] font-medium"
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button
          className="h-11 rounded-[14px] px-6 text-[15px] font-medium"
          onClick={onSave}
        >
          Save
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
