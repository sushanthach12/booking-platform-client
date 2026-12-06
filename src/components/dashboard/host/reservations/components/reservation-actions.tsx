"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { HostBookingSummary } from "@/domain/entities";
import { Loader2, MoreHorizontal } from "lucide-react";
import { stayPhase } from "../utils/stay-timing";

export interface ReservationActionHandlers {
  onAccept: (booking: HostBookingSummary) => void;
  onDecline: (booking: HostBookingSummary) => void;
  onCancel: (booking: HostBookingSummary) => void;
}

/**
 * What the host can do with one reservation: answer a request, or cancel a
 * confirmed stay that hasn't ended. Renders nothing for anything else.
 */
export function ReservationActions({
  booking,
  busy,
  onAccept,
  onDecline,
  onCancel,
}: { booking: HostBookingSummary; busy: boolean } & ReservationActionHandlers) {
  if (booking.status === "pending") {
    return (
      <div className="flex shrink-0 items-center gap-2 max-sm:w-full">
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => onDecline(booking)}
          className="h-9 rounded-xl px-3.5 text-sm font-medium max-sm:flex-1"
        >
          Decline
        </Button>
        <Button
          disabled={busy}
          onClick={() => onAccept(booking)}
          className="h-9 min-w-[84px] rounded-xl max-sm:flex-1 bg-primary px-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary-dark"
        >
          {busy ? <Loader2 className="size-4 animate-spin" aria-label="Saving" /> : "Accept"}
        </Button>
      </div>
    );
  }

  if (booking.status === "confirmed" && stayPhase(booking) !== "ended") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            disabled={busy}
            className="size-9 shrink-0 rounded-xl text-muted-foreground hover:text-foreground"
            aria-label={`More actions for ${booking.guestName ?? "this reservation"}`}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <MoreHorizontal className="size-4" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48 rounded-[14px] p-1">
          <DropdownMenuItem
            onSelect={() => onCancel(booking)}
            className="h-9 rounded-[10px] px-2.5 text-sm text-destructive focus:bg-destructive/10 focus:text-destructive"
          >
            Cancel reservation
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return null;
}
