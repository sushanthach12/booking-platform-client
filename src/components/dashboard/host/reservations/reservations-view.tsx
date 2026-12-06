"use client";

import {
  GUEST_PAGE_CLASS,
  GUEST_PRIMARY_BUTTON_CLASS,
  GuestEmptyState,
  GuestPageHeader,
  LINE_TAB_TRIGGER_CLASS,
  TabCount,
} from "@/components/dashboard/guest/guest-page-parts";
import { SidebarToggle } from "@/components/dashboard/sidebar-toggle";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarCheck, CalendarDays, CloudOff, Inbox } from "lucide-react";
import Link from "next/link";
import { ReservationsList } from "./components/reservations-list";
import { DatesSelect, ReservationsPager, ReservationsSkeleton } from "./components/reservations-controls";
import { RESERVATIONS_PAGE_SIZE, useReservations } from "./hooks/use-reservations";
import { RESERVATION_DATES, RESERVATION_TABS, type ReservationTab } from "./utils/reservation-filters";

const TAB_EMPTY: Record<ReservationTab, { title: string; description: string }> = {
  upcoming: { title: "No upcoming stays", description: "Confirmed stays that haven't ended show up here, soonest first." },
  requests: { title: "You're all caught up", description: "Booking requests that need your reply show up here." },
  completed: { title: "No completed stays yet", description: "Stays move here once the guest has checked out." },
  cancelled: { title: "Nothing cancelled", description: "Reservations you or a guest cancel show up here." },
  all: { title: "No reservations", description: "Nothing matches these dates." },
};

/** Requests waiting on the host get the warm count, so they're found first. */
function RequestCount({ value }: { value: number }) {
  if (value === 0) return <TabCount value={0} />;
  return (
    <span className="rounded-full bg-warm-accent-subtle px-2 py-0.5 text-xs font-semibold text-foreground">
      {value}
    </span>
  );
}

/**
 * Host reservations: tabs for upcoming stays, requests, history and
 * cancellations, a stay-dates filter, and accept / decline / cancel per row.
 */
export function ReservationsView({ initialTab }: { initialTab: ReservationTab }) {
  const r = useReservations(initialTab);
  const datesMeta = RESERVATION_DATES.find((d) => d.value === r.dates);
  const firstRun = r.ever === 0;

  const summary =
    r.ever != null && r.ever > 0 && r.dates === "any"
      ? [
          r.counts.requests > 0 ? `${r.counts.requests} waiting for your reply` : null,
          `${r.counts.upcoming} upcoming`,
          `${r.ever} in total`,
        ]
          .filter(Boolean)
          .join(" · ")
      : r.ever && r.dates !== "any"
        ? `Showing stays ${datesMeta?.phrase}`
        : undefined;

  let content: React.ReactNode;
  if (r.error) {
    content = (
      <GuestEmptyState
        icon={CloudOff}
        title="We couldn't load your reservations"
        description="The connection may have dropped. Your bookings are safe."
        action={
          <Button variant="outline" className="h-11 rounded-xl px-5" onClick={r.retry}>
            Try again
          </Button>
        }
      />
    );
  } else if (r.loading) {
    content = <ReservationsSkeleton />;
  } else if (firstRun) {
    content = (
      <GuestEmptyState
        icon={CalendarCheck}
        title="No reservations yet"
        description="When a guest books or asks to book one of your places, it shows up here for you to answer."
        action={
          <Button asChild className={GUEST_PRIMARY_BUTTON_CLASS}>
            <Link href="/dashboard/host/listings">View your listings</Link>
          </Button>
        }
      />
    );
  } else if (r.bookings.length === 0) {
    const empty = TAB_EMPTY[r.tab];
    const filtered = r.dates !== "any";
    content = (
      <GuestEmptyState
        icon={r.tab === "requests" ? Inbox : CalendarDays}
        title={filtered ? `Nothing ${datesMeta?.phrase}` : empty.title}
        description={filtered ? "Try other dates, or show reservations for any dates." : empty.description}
        action={
          filtered ? (
            <Button variant="outline" className="h-11 rounded-xl px-5" onClick={() => r.setDates("any")}>
              Show any dates
            </Button>
          ) : undefined
        }
      />
    );
  } else {
    content = (
      <>
        <ReservationsList bookings={r.bookings} busyId={r.busyId} decide={r.decide} />
        <ReservationsPager
          page={r.page}
          totalPages={r.totalPages}
          total={r.total}
          pageSize={RESERVATIONS_PAGE_SIZE}
          onPageChange={(p) => {
            r.setPage(p);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </>
    );
  }

  const showFilters = !r.error && !firstRun;

  return (
    <div className={GUEST_PAGE_CLASS}>
      <div className="flex items-start gap-3">
        <SidebarToggle className="mt-1 -ml-2" />
        <div className="min-w-0 flex-1">
          <GuestPageHeader
            title="Reservations"
            summary={summary}
            actions={showFilters ? <DatesSelect value={r.dates} onChange={r.setDates} /> : undefined}
          />
        </div>
      </div>

      {showFilters && (
        <Tabs
          value={r.tab}
          onValueChange={(v) => r.setTab(v as ReservationTab)}
          className="mt-8 border-b border-border"
        >
          <TabsList variant="line" className="h-auto w-full justify-start gap-6 overflow-x-auto p-0 [scrollbar-width:none]">
            {RESERVATION_TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className={LINE_TAB_TRIGGER_CLASS}>
                {t.label}
                {t.value === "requests" ? <RequestCount value={r.counts.requests} /> : <TabCount value={r.counts[t.value]} />}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      )}

      <section className="mt-8 flex-1" aria-live="polite">
        {content}
      </section>
    </div>
  );
}
