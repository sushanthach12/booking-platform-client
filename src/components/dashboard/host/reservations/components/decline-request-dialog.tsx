"use client";

import { Modal } from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { HostBookingSummary } from "@/domain/entities";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { stayRange } from "../utils/stay-timing";

const NOTE_LIMIT = 500;

/**
 * Confirms declining a booking request, with an optional note for the guest.
 * `onDecline` resolves true when the request was declined; the dialog closes then.
 */
export function DeclineRequestDialog({
  booking,
  onClose,
  onDecline,
}: {
  booking: HostBookingSummary | null;
  onClose: () => void;
  onDecline: (booking: HostBookingSummary, note?: string) => Promise<boolean>;
}) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const close = () => {
    if (saving) return;
    setNote("");
    onClose();
  };

  const submit = async () => {
    if (!booking) return;
    setSaving(true);
    const ok = await onDecline(booking, note.trim() || undefined);
    setSaving(false);
    if (ok) {
      setNote("");
      onClose();
    }
  };

  return (
    <Modal open={booking != null} onOpenChange={(open) => !open && close()} className="max-w-md">
      <Modal.Header>Decline this request?</Modal.Header>
      <Modal.Body className="space-y-5">
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          {booking?.guestName ?? "The guest"} won&apos;t be charged, and{" "}
          {booking ? stayRange(booking) : "these dates"} open up for other guests again.
        </p>
        <div className="space-y-2">
          <Label htmlFor="decline-note" className="text-sm font-medium text-foreground">
            Note for the guest <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id="decline-note"
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, NOTE_LIMIT))}
            rows={3}
            placeholder="Sorry, those dates no longer work for us."
            className="resize-none rounded-xl text-[15px]"
          />
          <p className="text-right text-xs text-muted-foreground">
            {note.length}/{NOTE_LIMIT}
          </p>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline" className="h-11 rounded-xl px-5" onClick={close} disabled={saving}>
          Keep request
        </Button>
        <Button
          className="h-11 rounded-xl bg-destructive px-5 font-semibold text-white hover:bg-destructive/90"
          onClick={submit}
          disabled={saving}
        >
          {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Decline request
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
