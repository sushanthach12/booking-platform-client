import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface BookingHeaderProps {
  /** Property id for the back link (to /properties/[id]). */
  propertyId: string;
  title?: string;
}

/** Page title for checkout, with a back link to the listing. */
export function BookingHeader({
  propertyId,
  title = "Confirm and pay",
}: BookingHeaderProps) {
  return (
    <div className="mb-8 flex items-center gap-3 lg:mb-10 lg:gap-4">
      <Link
        href={`/properties/${propertyId}`}
        aria-label="Back to the listing"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background-muted text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-5" strokeWidth={1.75} />
      </Link>
      <h1 className="font-display text-[clamp(26px,3vw,34px)] font-medium leading-tight tracking-[-0.025em] text-foreground">
        {title}
      </h1>
    </div>
  );
}
