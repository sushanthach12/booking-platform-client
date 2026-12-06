import { getAmenityIcon } from "@/components/shared/amenity-icon";
import type { IBecomeHostPropertyFormData } from "@/domain/entities";
import { formatCurrency } from "@/lib/utils/currency";
import { format, isValid, parse } from "date-fns";
import { Ban, Check } from "lucide-react";
import Link from "next/link";

interface OverviewTabProps {
  propertyId: string;
  form: IBecomeHostPropertyFormData;
}

/** Labels for the API's `ruleType` values. */
const RULE_LABELS: Record<string, string> = {
  pets: "Pets",
  smoking: "Smoking",
  no_smoking: "Smoking",
  parties: "Parties or events",
  quiet_hours: "Quiet hours",
  no_shoes: "Shoes indoors",
  no_alcohol: "Alcohol",
  check_in_time: "Check-in",
  check_out_time: "Check-out",
  max_guests: "Guest limit",
  other: "Other",
};

/** "15:00" → "3:00 PM"; anything unparseable is shown as stored. */
function clock(value?: string): string | null {
  if (!value) return null;
  const date = parse(value, "HH:mm", new Date());
  return isValid(date) ? format(date, "h:mm a") : value;
}

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border pt-6 first:border-0 first:pt-0">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-lg font-medium tracking-[-0.015em] text-foreground">
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium text-foreground">{value}</dd>
    </div>
  );
}

function EditLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="rounded text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      Edit
    </Link>
  );
}

/** What guests read about the place, and the terms of a stay. */
export function OverviewTab({ propertyId, form }: OverviewTabProps) {
  const editHref = `/dashboard/host/listings/${propertyId}/edit`;
  const currency = form.currency || "INR";
  const rules = form.rules ?? [];
  const checkIn = clock(form.checkInTime);
  const checkOut = clock(form.checkOutTime);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="space-y-6">
        <Section title="About this place" action={<EditLink href={editHref} />}>
          <p className="max-w-[68ch] whitespace-pre-line text-pretty text-[15px] leading-relaxed text-foreground/85">
            {form.description?.trim() || (
              <span className="text-muted-foreground">
                No description yet. Guests book more often when they know what makes the place yours.
              </span>
            )}
          </p>
        </Section>

        <Section title="Amenities" action={<EditLink href={editHref} />}>
          {form.amenities?.length ? (
            <ul className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {form.amenities.map((name) => {
                const Icon = getAmenityIcon(name);
                return (
                  <li key={name} className="flex items-center gap-3 text-[15px] text-foreground">
                    <Icon className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
                    {name}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No amenities added yet.</p>
          )}
        </Section>

        <Section title="House rules" action={<EditLink href={editHref} />}>
          {rules.length ? (
            <ul className="space-y-3">
              {rules.map((rule, i) => (
                <li key={`${rule.type}-${i}`} className="flex items-start gap-3 text-[15px]">
                  {rule.allowed ? (
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  ) : (
                    <Ban className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                  )}
                  <span>
                    <span className="font-medium text-foreground">
                      {RULE_LABELS[rule.type] ?? rule.type.replace(/_/g, " ")}
                    </span>
                    <span className="text-muted-foreground">
                      {" · "}
                      {rule.description?.trim() || (rule.allowed ? "Allowed" : "Not allowed")}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No house rules added yet.</p>
          )}
        </Section>
      </div>

      <aside className="rounded-[22px] bg-background-muted p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-medium tracking-[-0.015em] text-foreground">
            Pricing and stays
          </h2>
          <EditLink href={editHref} />
        </div>
        <dl className="mt-3 divide-y divide-border">
          <Row
            label="Nightly rate"
            value={form.basePrice ? formatCurrency(form.basePrice, currency) : "Not set"}
          />
          <Row
            label="Length of stay"
            value={
              form.minNights && form.maxNights
                ? `${form.minNights}–${plural(form.maxNights, "night")}`
                : "Not set"
            }
          />
          <Row label="Guests" value={form.maxGuests ? `Up to ${form.maxGuests}` : "Not set"} />
          <Row label="Check-in" value={checkIn ? `After ${checkIn}` : "Not set"} />
          <Row label="Check-out" value={checkOut ? `Before ${checkOut}` : "Not set"} />
        </dl>
      </aside>
    </div>
  );
}
