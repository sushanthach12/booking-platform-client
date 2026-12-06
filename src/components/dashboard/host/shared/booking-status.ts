/** How each booking status reads to a host, and its pill colours. */
export const BOOKING_STATUS: Record<string, { label: string; className: string }> = {
  confirmed: { label: "Confirmed", className: "bg-primary/10 text-primary" },
  pending: { label: "Awaiting reply", className: "bg-warm-accent-subtle text-foreground" },
  completed: { label: "Completed", className: "bg-background-muted text-muted-foreground" },
  cancelled: { label: "Cancelled", className: "bg-destructive/10 text-destructive" },
  declined: { label: "Declined", className: "bg-destructive/10 text-destructive" },
};

/** Label and pill colours for a status, with a neutral fallback for unknown ones. */
export function bookingStatus(status?: string): { label: string; className: string } {
  return (
    BOOKING_STATUS[status ?? ""] ?? {
      label: status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown",
      className: "bg-background-muted text-muted-foreground",
    }
  );
}
