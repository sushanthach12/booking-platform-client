import { getAmenityIcon } from "@/components/shared/amenity-icon";
import type { IBecomeHostPropertyFormData } from "@/domain/entities";
import { Ban, Check, MapPin } from "lucide-react";
import {
  EmptyLine,
  LIST_ICON_CLASS,
  LIST_ICON_STROKE,
  OverviewSection,
  StayDetailsPanel,
} from "./overview-parts";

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

/** Two-column list shared by amenities and house rules. */
const LIST_CLASS = "grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2";

/**
 * What guests read about the place (description, where it is, amenities,
 * house rules) with the terms of a stay beside it. Each block's Edit link
 * opens that section of the edit page directly.
 */
export function OverviewTab({ propertyId, form }: OverviewTabProps) {
  const edit = (section: string) => `/dashboard/host/listings/${propertyId}/edit?section=${section}`;
  const rules = form.rules ?? [];
  const amenities = form.amenities ?? [];
  const street = [form.addressLine1, form.addressLine2].filter(Boolean).join(", ");
  const area = [form.city, form.state, form.postalCode].filter(Boolean).join(", ");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-x-14">
      <OverviewSection title="About this place" editHref={edit("details")} first>
        {form.description?.trim() ? (
          <p className="max-w-[68ch] whitespace-pre-line text-pretty text-[15px] leading-7 text-foreground/80 sm:text-base">
            {form.description.trim()}
          </p>
        ) : (
          <EmptyLine>
            No description yet. Guests book more often when they know what makes the place yours.
          </EmptyLine>
        )}
      </OverviewSection>

      {/* Beside the sections on large screens; after the description on small ones. */}
      <StayDetailsPanel
        form={form}
        editHref={edit("pricing")}
        className="mb-8 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mb-0 lg:self-start"
      />

      <OverviewSection
        title="Location"
        editHref={edit("location")}
        className="max-lg:border-t-0 max-lg:pt-0"
      >
        {street || area ? (
          <div className="flex items-start gap-3">
            <MapPin className={`${LIST_ICON_CLASS} mt-0.5`} strokeWidth={LIST_ICON_STROKE} aria-hidden />
            <address className="text-[15px] not-italic leading-relaxed">
              {street && <span className="block text-foreground">{street}</span>}
              <span className={street ? "block text-muted-foreground" : "block text-foreground"}>
                {[area, form.country].filter(Boolean).join(" · ")}
              </span>
            </address>
          </div>
        ) : (
          <EmptyLine>No address yet. Guests need it to find the place once they book.</EmptyLine>
        )}
      </OverviewSection>

      <OverviewSection title="Amenities" editHref={edit("amenities")}>
        {amenities.length ? (
          <ul className={LIST_CLASS}>
            {amenities.map((name) => {
              const Icon = getAmenityIcon(name);
              return (
                <li key={name} className="flex items-center gap-3.5 text-[15px] text-foreground">
                  <Icon className={LIST_ICON_CLASS} strokeWidth={LIST_ICON_STROKE} aria-hidden />
                  {name}
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyLine>No amenities yet. Guests filter by these, so add everything you offer.</EmptyLine>
        )}
      </OverviewSection>

      <OverviewSection title="House rules" editHref={edit("amenities")} className="pb-0">
        {rules.length ? (
          <ul className={LIST_CLASS}>
            {rules.map((rule, i) => {
              const Icon = rule.allowed ? Check : Ban;
              return (
                <li key={`${rule.type}-${i}`} className="flex items-start gap-3.5">
                  <Icon
                    className={`${LIST_ICON_CLASS} mt-0.5`}
                    strokeWidth={LIST_ICON_STROKE}
                    aria-hidden
                  />
                  <div className="min-w-0 text-[15px] leading-snug">
                    <p className="text-foreground">
                      {RULE_LABELS[rule.type] ?? rule.type.replace(/_/g, " ")}
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {rule.description?.trim() || (rule.allowed ? "Allowed" : "Not allowed")}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyLine>No house rules yet. Clear rules set expectations before guests arrive.</EmptyLine>
        )}
      </OverviewSection>
    </div>
  );
}
