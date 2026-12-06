"use client";

import {
  GUEST_CARD_GRID_CLASS,
  GUEST_PAGE_CLASS,
  GUEST_PRIMARY_BUTTON_CLASS,
  GuestEmptyState,
  GuestPageHeader,
} from "@/components/dashboard/guest/guest-page-parts";
import { SidebarToggle } from "@/components/dashboard/sidebar-toggle";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CloudOff, Home, Plus } from "lucide-react";
import Link from "next/link";
import { ListingCard, ListingCardSkeleton } from "./components/listing-card";
import type { ListingFilter } from "./hooks/use-listings";
import { useListings } from "./hooks/use-listings";

const NEW_LISTING_HREF = "/become-host?start=1";

const TABS: { value: ListingFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Live" },
  { value: "paused", label: "Paused" },
  { value: "draft", label: "Drafts" },
];

const FILTERED_EMPTY: Record<
  Exclude<ListingFilter, "all">,
  { title: string; description: string }
> = {
  active: {
    title: "Nothing live right now",
    description:
      "Listings you publish, or switch back on after pausing, show up here.",
  },
  paused: {
    title: "No paused listings",
    description:
      "Pause a listing from its page to stop new bookings without deleting it.",
  },
  draft: {
    title: "No drafts",
    description: "Listings you start but don't publish yet are saved here.",
  },
};

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** Host listings: live, paused and draft listings, newest first, with a status filter. */
export function ListingsGridView() {
  const { listings, counts, loading, error, retry, filter, setFilter } =
    useListings();

  const summary =
    loading || error || counts.all === 0
      ? undefined
      : [
          plural(counts.all, "listing"),
          counts.active ? `${counts.active} live` : null,
          counts.paused ? `${counts.paused} paused` : null,
          counts.draft ? plural(counts.draft, "draft") : null,
        ]
          .filter(Boolean)
          .join(" · ");

  const addButton = (
    <Button asChild className={GUEST_PRIMARY_BUTTON_CLASS}>
      <Link href={NEW_LISTING_HREF}>
        <Plus className="size-4" aria-hidden />
        Add listing
      </Link>
    </Button>
  );

  let content: React.ReactNode;
  if (loading) {
    content = (
      <div
        className={GUEST_CARD_GRID_CLASS}
        role="status"
        aria-label="Loading your listings"
      >
        {Array.from({ length: 6 }, (_, i) => (
          <ListingCardSkeleton key={i} />
        ))}
      </div>
    );
  } else if (error) {
    content = (
      <GuestEmptyState
        icon={CloudOff}
        title="We couldn't load your listings"
        description="Check your connection and try again."
        action={
          <Button
            variant="outline"
            className="h-11 rounded-xl px-5"
            onClick={retry}
          >
            Try again
          </Button>
        }
      />
    );
  } else if (counts.all === 0) {
    content = (
      <GuestEmptyState
        icon={Home}
        title="List your first place"
        description="Add the details, a nightly price and photos. Each step saves as you go, so you can finish later."
        action={addButton}
      />
    );
  } else if (listings.length === 0 && filter !== "all") {
    const empty = FILTERED_EMPTY[filter];
    content = (
      <GuestEmptyState
        icon={Home}
        title={empty.title}
        description={empty.description}
      />
    );
  } else {
    content = (
      <ul className={GUEST_CARD_GRID_CLASS}>
        {listings.map((listing, i) => (
          <li key={listing.id}>
            <ListingCard listing={listing} eager={i < 3} />
          </li>
        ))}
      </ul>
    );
  }

  const showTabs = !loading && !error && counts.all > 0;

  return (
    <div className={GUEST_PAGE_CLASS}>
      <div className="flex items-start gap-3">
        <SidebarToggle className="mt-1 -ml-2" />
        <div className="min-w-0 flex-1">
          <GuestPageHeader
            title="Listings"
            summary={summary}
            actions={counts.all > 0 ? addButton : undefined}
          />
        </div>
      </div>

      {showTabs && (
        <Tabs
          value={filter}
          onValueChange={(v) => setFilter(v as ListingFilter)}
          className="mt-8 border-b border-border"
        >
          <TabsList variant="line" className="h-auto gap-6 p-0">
            {TABS.filter(
              (t) =>
                t.value !== "draft" || counts.draft > 0 || filter === "draft",
            ).map((t) => (
              <TabsTrigger
                key={t.value}
                value={t.value}
                className="h-auto flex-none px-0 pb-3 pt-0 text-[15px] text-muted-foreground group-data-[orientation=horizontal]/tabs:after:-bottom-px after:bg-primary data-[state=active]:text-foreground"
              >
                {t.label}
                <span className="rounded-full bg-background-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {counts[t.value]}
                </span>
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
