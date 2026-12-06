"use client";

import { CancelBookingModal } from "@/components/ui/cancel-booking-modal";
import type { HostBookingDecision, HostBookingSummary } from "@/domain/entities";
import { useState } from "react";
import { stayPhase } from "../utils/stay-timing";
import { DeclineRequestDialog } from "./decline-request-dialog";
import { ReservationRow } from "./reservation-row";

const canAct = (b: HostBookingSummary) =>
  b.status === "pending" || (b.status === "confirmed" && stayPhase(b) !== "ended");

/**
 * The reservation rows plus the decline and cancel confirmations. Accepting
 * needs no confirmation: it is what the guest asked for.
 */
export function ReservationsList({
  bookings,
  busyId,
  decide,
}: {
  bookings: HostBookingSummary[];
  busyId: string | null;
  decide: (id: string, decision: HostBookingDecision, reason?: string) => Promise<boolean>;
}) {
  const [declining, setDeclining] = useState<HostBookingSummary | null>(null);
  const [cancelling, setCancelling] = useState<HostBookingSummary | null>(null);
  const reserveActions = bookings.some(canAct);

  return (
    <>
      <ul className="divide-y divide-border overflow-hidden rounded-[22px] border border-border bg-card">
        {bookings.map((b) => (
          <ReservationRow
            key={b.id}
            booking={b}
            busy={busyId === b.id}
            reserveActions={reserveActions}
            onAccept={(booking) => void decide(booking.id, "accepted")}
            onDecline={setDeclining}
            onCancel={setCancelling}
          />
        ))}
      </ul>

      <DeclineRequestDialog
        booking={declining}
        onClose={() => setDeclining(null)}
        onDecline={(booking, note) => decide(booking.id, "declined", note)}
      />
      <CancelBookingModal
        open={cancelling != null}
        role="host"
        onClose={() => setCancelling(null)}
        onConfirm={async (reason) => {
          if (cancelling && (await decide(cancelling.id, "cancelled", reason))) setCancelling(null);
        }}
      />
    </>
  );
}
