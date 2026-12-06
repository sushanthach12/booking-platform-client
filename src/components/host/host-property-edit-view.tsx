"use client";

import {
  AmenitiesStep,
  LocationStep,
  PhotosStep,
  PricingStep,
  PropertyDetailsStep,
} from "@/components/become-a-host/steps";
import {
  GUEST_PRIMARY_BUTTON_CLASS,
  GuestEmptyState,
} from "@/components/dashboard/guest/guest-page-parts";
import { PathBreadcrumb } from "@/components/shared/path-breadcrumb";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { IBecomeHostPropertyFormData } from "@/domain/entities";
import { ArrowLeft, ArrowRight, CloudOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { EditStepNav } from "./edit-step-nav";
import { EDIT_STEPS, useEditListing } from "./use-edit-listing";

const STEP_VIEWS = [PropertyDetailsStep, LocationStep, PricingStep, AmenitiesStep, PhotosStep];
const LISTINGS_HREF = "/dashboard/host/listings";

interface HostPropertyEditViewProps {
  propertyId: string;
  initialData: IBecomeHostPropertyFormData | null;
  /** Key of the section to open first (see EDIT_STEPS); unknown keys open the first. */
  initialSection?: string;
}

/**
 * Edit a listing section by section. The form sits on the page (no card),
 * with the sections listed beside it and a sticky save bar underneath.
 * Leaving a section saves it, so switching never loses changes.
 */
export function HostPropertyEditView({
  propertyId,
  initialData,
  initialSection,
}: HostPropertyEditViewProps) {
  const router = useRouter();
  const detailHref = `${LISTINGS_HREF}/${propertyId}`;
  const { formData, setFormData, loading, loadError, saving, saveStep, retry } =
    useEditListing(propertyId, initialData);
  const [current, setCurrent] = useState(() =>
    Math.max(0, EDIT_STEPS.findIndex((s) => s.key === initialSection)),
  );
  const isLast = current === EDIT_STEPS.length - 1;

  const goTo = async (next: number) => {
    if (next === current || saving) return;
    if (!(await saveStep(current))) return;
    setCurrent(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const finish = async () => {
    if (!(await saveStep(current))) return;
    toast.success("Listing updated");
    router.push(detailHref);
  };

  const StepView = STEP_VIEWS[current];

  let body: React.ReactNode;
  if (loading) {
    body = (
      <div className="max-w-3xl space-y-6" aria-busy>
        <Skeleton className="h-10 w-2/3 rounded-xl" />
        <Skeleton className="h-5 w-1/2 rounded-lg" />
        {[0, 1, 2].map((n) => (
          <Skeleton key={n} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    );
  } else if (loadError) {
    body = (
      <GuestEmptyState
        icon={CloudOff}
        title="We couldn't open this listing"
        description="The connection may have dropped. Try again, or go back to your listings."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" className="h-11 rounded-xl px-5" onClick={retry}>
              Try again
            </Button>
            <Button asChild variant="ghost" className="h-11 rounded-xl px-5">
              <Link href={LISTINGS_HREF}>Back to listings</Link>
            </Button>
          </div>
        }
      />
    );
  } else {
    body = (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[224px_minmax(0,1fr)] lg:gap-14">
        <EditStepNav
          steps={EDIT_STEPS}
          current={current}
          disabled={saving}
          onSelect={(i) => void goTo(i)}
        />
        <div className="min-w-0 max-w-3xl">
          <StepView formData={formData} setFormData={setFormData} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="shrink-0 border-b border-border bg-background px-5 py-4 sm:px-8 lg:px-10">
        <PathBreadcrumb
          items={[
            { label: "Listings", href: LISTINGS_HREF },
            { label: formData.title || "Listing", href: detailHref },
            { label: "Edit" },
          ]}
        />
      </div>

      <div className="flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">{body}</div>

      {!loading && !loadError && (
        <div className="sticky bottom-0 z-10 border-t border-border bg-background/95 px-5 py-3 backdrop-blur sm:px-8 lg:px-10">
          <div className="flex items-center justify-between gap-3">
            {current === 0 ? (
              <Button asChild variant="ghost" className="h-11 rounded-xl px-4">
                <Link href={detailHref}>Cancel</Link>
              </Button>
            ) : (
              <Button
                variant="ghost"
                className="h-11 rounded-xl px-4"
                disabled={saving}
                onClick={() => void goTo(current - 1)}
              >
                <ArrowLeft className="size-4" aria-hidden />
                Back
              </Button>
            )}
            <p className="hidden text-sm text-muted-foreground sm:block">
              Step {current + 1} of {EDIT_STEPS.length}
            </p>
            <Button
              className={GUEST_PRIMARY_BUTTON_CLASS}
              disabled={saving}
              onClick={() => void (isLast ? finish() : goTo(current + 1))}
            >
              {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {saving ? "Saving…" : isLast ? "Save and finish" : "Save and continue"}
              {!saving && !isLast && <ArrowRight className="size-4" aria-hidden />}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
