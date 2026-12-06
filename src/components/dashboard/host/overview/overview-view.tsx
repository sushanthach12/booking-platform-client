"use client";

import {
  GUEST_PAGE_CLASS,
  GUEST_PRIMARY_BUTTON_CLASS,
  GuestEmptyState,
  GuestPageHeader,
} from "@/components/dashboard/guest/guest-page-parts";
import { SidebarToggle } from "@/components/dashboard/sidebar-toggle";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import { CloudOff, House } from "lucide-react";
import Link from "next/link";
import { ComingUp } from "./components/coming-up";
import { KpiStrip } from "./components/kpi-strip";
import { ListingsSnapshot } from "./components/listings-snapshot";
import { NeedsAttention } from "./components/needs-attention";
import { OverviewSkeleton } from "./components/overview-skeleton";
import { PeriodSelect } from "./components/period-select";
import { PeriodStays } from "./components/period-stays";
import { useOverview } from "./hooks/use-overview";
import { OVERVIEW_PERIODS } from "./utils/overview-period";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/**
 * Host dashboard home: what needs a reply, the headline figures for a chosen
 * period, the stays in that period, this week's arrivals and departures, and
 * where each listing stands. A host with no listings sees one clear first step.
 */
export function OverviewView() {
  const { user } = useAuth();
  const { view, loading, error, period, setPeriod, retry } = useOverview();
  const periodLabel = OVERVIEW_PERIODS.find((p) => p.value === period)?.label ?? "";
  const firstRun = view != null && view.totalListings === 0;

  let body: React.ReactNode;
  if (loading) {
    body = <OverviewSkeleton />;
  } else if (error || !view) {
    body = (
      <GuestEmptyState
        icon={CloudOff}
        title="We couldn't load your overview"
        description="The connection may have dropped. Your listings and bookings are safe."
        action={
          <Button variant="outline" className="h-11 rounded-xl px-5" onClick={retry}>
            Try again
          </Button>
        }
      />
    );
  } else if (firstRun) {
    body = (
      <GuestEmptyState
        icon={House}
        title="List your first place"
        description="Add photos, set a nightly rate and publish when you're ready. There's no fee until a guest books."
        action={
          <Button asChild className={GUEST_PRIMARY_BUTTON_CLASS}>
            <Link href="/become-host">Start a listing</Link>
          </Button>
        }
      />
    );
  } else {
    body = (
      <div className="space-y-10">
        <NeedsAttention pendingRequests={view.pendingRequests} drafts={view.counts.draft} />
        <KpiStrip view={view} period={period} />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          <PeriodStays
            stays={view.stays}
            periodLabel={periodLabel}
            currency={view.currency}
            hasBookings={view.hasBookings}
            onShowAll={period === "all" ? undefined : () => setPeriod("all")}
          />
          <div className="space-y-10">
            <ComingUp events={view.upcoming} />
            <ListingsSnapshot counts={view.counts} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={GUEST_PAGE_CLASS}>
      <div className="flex items-start gap-3">
        <SidebarToggle className="mt-1 -ml-2" />
        <div className="min-w-0 flex-1">
          <GuestPageHeader
            title={`${greeting()}${user?.firstName ? `, ${user.firstName}` : ""}`}
            summary={<span suppressHydrationWarning>{format(new Date(), "EEEE, d MMMM")}</span>}
            actions={
              !loading && !error && !firstRun ? <PeriodSelect value={period} onChange={setPeriod} /> : undefined
            }
          />
        </div>
      </div>
      <div className="mt-8">{body}</div>
    </div>
  );
}
