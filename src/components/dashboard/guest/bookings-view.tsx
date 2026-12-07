"use client";

import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BOOKINGS_PAGE_SIZES,
  type BookingListTab,
  type BookingsSummary,
  useBookingList,
} from "@/domain/hooks/dashboard/use-booking-list";
import { formatCurrency } from "@/lib/utils/currency";
import { CalendarDays, CloudOff, History } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { BookingListCard, BookingListCardSkeleton } from "./booking-list-card";
import {
  GUEST_CARD_FIRST_ROW,
  GUEST_CARD_GRID_CLASS,
  GUEST_PAGE_CLASS,
  GUEST_PRIMARY_BUTTON_CLASS,
  GuestEmptyState,
  GuestPageHeader,
} from "./guest-page-parts";

// Re-exported for the legacy /account bookings tab.
export type { BookingsSummary };

const TABS: { value: BookingListTab; label: string; count: (s: BookingsSummary) => number }[] = [
  { value: "upcoming", label: "Upcoming", count: (s) => s.upcomingCount },
  { value: "past", label: "Past", count: (s) => s.pastCount },
];

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function SummaryLine({ summary }: { summary: BookingsSummary | null }) {
  if (!summary) return null;
  const trips = summary.upcomingCount + summary.pastCount;
  if (trips === 0) return <>Your stays will show up here once you book.</>;
  return (
    <>
      {plural(trips, "trip")} · {plural(summary.uniqueLocations, "destination")} ·{" "}
      <span className="tabular-nums">{formatCurrency(summary.totalSpent, summary.currency)}</span> spent
    </>
  );
}

/** Guest dashboard bookings: upcoming and past stays as a card grid. */
export function BookingsView() {
  const list = useBookingList();
  const { tab, bookings, pagination, loading, error, summary } = list;
  const topRef = useRef<HTMLDivElement>(null);

  function goToPage(next: number) {
    list.changePage(next);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  let content: React.ReactNode;
  if (loading) {
    content = (
      <div className={GUEST_CARD_GRID_CLASS} aria-busy>
        {Array.from({ length: 6 }, (_, i) => (
          <BookingListCardSkeleton key={i} />
        ))}
      </div>
    );
  } else if (error) {
    content = (
      <GuestEmptyState
        icon={CloudOff}
        title="Bookings didn't load"
        description={error}
        action={
          <Button variant="outline" className="h-11 rounded-xl px-5" onClick={list.reload}>
            Try again
          </Button>
        }
      />
    );
  } else if (bookings.length === 0) {
    content =
      tab === "upcoming" ? (
        <GuestEmptyState
          icon={CalendarDays}
          title="No upcoming stays"
          description="When you book a stay, its dates and total will show up here."
          action={
            <Button asChild className={GUEST_PRIMARY_BUTTON_CLASS}>
              <Link href="/search">Find a stay</Link>
            </Button>
          }
        />
      ) : (
        <GuestEmptyState
          icon={History}
          title="No past stays yet"
          description="Stays you've completed or cancelled will be listed here."
        />
      );
  } else {
    content = (
      <>
        <div className={GUEST_CARD_GRID_CLASS}>
          {bookings.map((b, i) => (
            <BookingListCard key={b.id} booking={b} eager={i < GUEST_CARD_FIRST_ROW} />
          ))}
        </div>
        {pagination && pagination.total > BOOKINGS_PAGE_SIZES[0] && (
          <Pagination
            page={list.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={list.limit}
            onPageChange={goToPage}
            onLimitChange={list.changeLimit}
            rowsPerPageOptions={BOOKINGS_PAGE_SIZES}
            className="mt-10"
          />
        )}
      </>
    );
  }

  return (
    <div ref={topRef} className={GUEST_PAGE_CLASS}>
      <GuestPageHeader title="Bookings" summary={<SummaryLine summary={summary} />} />

      <Tabs
        value={tab}
        onValueChange={(v) => list.changeTab(v as BookingListTab)}
        className="mt-8 border-b border-border"
      >
        <TabsList variant="line" className="h-auto gap-6 p-0">
          {TABS.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="h-auto flex-none px-0 pb-3 pt-0 text-[15px] text-muted-foreground group-data-[orientation=horizontal]/tabs:after:-bottom-px after:bg-primary data-[state=active]:text-foreground"
            >
              {t.label}
              {summary && (
                <span className="rounded-full bg-background-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                  {t.count(summary)}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <section className="mt-8 flex-1" aria-live="polite">
        {content}
      </section>
    </div>
  );
}
