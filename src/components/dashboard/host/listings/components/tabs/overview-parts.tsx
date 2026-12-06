import type { IBecomeHostPropertyFormData } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { format, isValid, parse } from "date-fns";
import { LogIn, LogOut, type LucideIcon, Moon, Pencil, Users } from "lucide-react";
import Link from "next/link";

/** Shared icon treatment for every list on the overview: 20px line icons, light stroke. */
export const LIST_ICON_CLASS = "size-5 shrink-0 text-muted-foreground";
export const LIST_ICON_STROKE = 1.5;

/** "15:00" or "15:00:00" → "3:00 PM"; anything unparseable is shown as stored. */
function clock(value?: string): string | null {
  if (!value) return null;
  const date = parse(value.slice(0, 5), "HH:mm", new Date());
  return isValid(date) ? format(date, "h:mm a") : value;
}

function nights(min?: number, max?: number): string | null {
  if (!min || !max) return null;
  if (min === max) return `${min} night${min === 1 ? "" : "s"}`;
  return `${min}–${max} nights`;
}

/** Quiet "Edit" link that opens one section of the edit page. */
export function EditLink({ href, section }: { href: string; section: string }) {
  return (
    <Link
      href={href}
      className="-mr-2.5 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-background-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Pencil className="size-3.5" aria-hidden />
      Edit<span className="sr-only"> {section}</span>
    </Link>
  );
}

/** One titled block of the overview, divided from the one above by a hairline. */
export function OverviewSection({
  title,
  editHref,
  first,
  className,
  children,
}: {
  title: string;
  editHref: string;
  first?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={cn(!first && "border-t border-border pt-8", "pb-8 lg:col-start-1", className)}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-medium tracking-[-0.015em] text-foreground sm:text-[22px]">
          {title}
        </h2>
        <EditLink href={editHref} section={title.toLowerCase()} />
      </div>
      {children}
    </section>
  );
}

/** Muted line used when a section has nothing in it yet. */
export function EmptyLine({ children }: { children: React.ReactNode }) {
  return <p className="max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground">{children}</p>;
}

function StayRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string | null }) {
  return (
    <div className="flex items-center gap-3 py-3.5">
      <Icon className={LIST_ICON_CLASS} strokeWidth={LIST_ICON_STROKE} aria-hidden />
      <dt className="text-[15px] text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "ml-auto text-right text-[15px] tabular-nums",
          value ? "font-medium text-foreground" : "text-muted-foreground",
        )}
      >
        {value ?? "Not set"}
      </dd>
    </div>
  );
}

/**
 * The terms of a stay (guests, nights, arrival and departure) in one muted
 * panel. The nightly rate lives in the summary above, so it isn't repeated.
 */
export function StayDetailsPanel({
  form,
  editHref,
  className,
}: {
  form: IBecomeHostPropertyFormData;
  editHref: string;
  className?: string;
}) {
  const checkIn = clock(form.checkInTime);
  const checkOut = clock(form.checkOutTime);

  return (
    <aside aria-label="Stay details" className={cn("rounded-[22px] bg-background-muted px-6 pb-3 pt-5", className)}>
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg font-medium tracking-[-0.015em] text-foreground">
          Stay details
        </h2>
        <EditLink href={editHref} section="stay details" />
      </div>
      <dl className="mt-2 divide-y divide-border">
        <StayRow icon={Users} label="Guests" value={form.maxGuests ? `Up to ${form.maxGuests}` : null} />
        <StayRow icon={Moon} label="Length of stay" value={nights(form.minNights, form.maxNights)} />
        <StayRow icon={LogIn} label="Check-in" value={checkIn && `After ${checkIn}`} />
        <StayRow icon={LogOut} label="Check-out" value={checkOut && `Before ${checkOut}`} />
      </dl>
    </aside>
  );
}
