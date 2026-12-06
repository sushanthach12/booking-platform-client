"use client";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getAuthUseCase } from "@/domain/di";
import { toastError } from "@/lib/utils/toast";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Sidebar log-out control. Opens a small confirmation popover instead of
 * signing out on the first click, so a stray tap doesn't end the session.
 */
export function SidebarLogoutButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await getAuthUseCase().logout();
      setOpen(false);
      // The dashboard needs a session, so leave it once signed out.
      router.push("/");
      router.refresh();
    } catch (err) {
      toastError(err, "Couldn't log you out. Please try again.");
      setLoggingOut(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={(next) => !loggingOut && setOpen(next)}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Log out"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-foreground/5 data-[state=open]:text-destructive"
        >
          <LogOut className="size-4" strokeWidth={1.75} aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="right"
        align="end"
        sideOffset={14}
        alignOffset={-6}
        className="w-60 rounded-2xl border-border p-4 shadow-[0_12px_32px_-12px_rgba(42,59,46,0.22)]"
      >
        <PopoverHeader className="gap-1">
          <PopoverTitle className="text-sm font-semibold text-foreground">
            Log out of Stayly?
          </PopoverTitle>
          <PopoverDescription className="text-[13px] leading-snug">
            You&apos;ll need to sign in again to see your bookings and wishlist.
          </PopoverDescription>
        </PopoverHeader>
        <div className="mt-3.5 flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-8 flex-1 rounded-[10px] text-[13px] font-medium shadow-none"
            disabled={loggingOut}
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="h-8 flex-1 rounded-[10px] text-[13px] font-medium"
            disabled={loggingOut}
            onClick={handleLogout}
          >
            {loggingOut ? "Logging out…" : "Log out"}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
