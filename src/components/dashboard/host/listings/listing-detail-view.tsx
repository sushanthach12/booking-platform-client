"use client";

import {
  GUEST_PAGE_CLASS,
  GuestEmptyState,
  LINE_TAB_TRIGGER_CLASS,
  TabCount,
} from "@/components/dashboard/guest/guest-page-parts";
import { SidebarToggle } from "@/components/dashboard/sidebar-toggle";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, CloudOff } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ListingDetailSkeleton } from "./components/listing-detail-skeleton";
import { ListingHero } from "./components/listing-hero";
import { BookingsTab } from "./components/tabs/bookings-tab";
import { OverviewTab } from "./components/tabs/overview-tab";
import { PerformanceTab } from "./components/tabs/performance-tab";
import { ReviewsTab } from "./components/tabs/reviews-tab";
import { useListingDetail } from "./hooks/use-listing-detail";

const LISTINGS_HREF = "/dashboard/host/listings";

function TopBar() {
  return (
    <div className="mb-3 flex items-center gap-1">
      <SidebarToggle className="-ml-2" />
      <Link
        href={LISTINGS_HREF}
        className="inline-flex h-9 items-center gap-1 rounded-lg pl-1 pr-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-background-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Listings
      </Link>
    </div>
  );
}

/** One listing from the host's side: summary, details, bookings, reviews and earnings. */
export function ListingDetailView({ propertyId }: { propertyId: string }) {
  const { data, loading, error, retry, toggleStatus } = useListingDetail(propertyId);

  let body: React.ReactNode;
  if (loading) {
    body = <ListingDetailSkeleton />;
  } else if (error || !data) {
    body = (
      <GuestEmptyState
        icon={CloudOff}
        title="We couldn't open this listing"
        description="It may have been deleted, or the connection dropped. Try again, or go back to your listings."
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
    const { form, summary, bookings, reviews } = data;
    const reviewCount = summary?.reviewCount || reviews.length;
    const currency = form.currency || summary?.currency || "INR";

    body = (
      <>
        <ListingHero
          propertyId={propertyId}
          form={form}
          summary={summary}
          bookings={bookings}
          reviewCount={reviewCount}
          onToggleStatus={toggleStatus}
        />

        <Tabs defaultValue="overview" className="mt-10 gap-0">
          <div className="overflow-x-auto border-b border-border">
            <TabsList variant="line" className="h-auto gap-6 p-0">
              <TabsTrigger value="overview" className={LINE_TAB_TRIGGER_CLASS}>
                Overview
              </TabsTrigger>
              <TabsTrigger value="bookings" className={LINE_TAB_TRIGGER_CLASS}>
                Bookings
                <TabCount value={bookings.length} />
              </TabsTrigger>
              <TabsTrigger value="reviews" className={LINE_TAB_TRIGGER_CLASS}>
                Reviews
                <TabCount value={reviews.length} />
              </TabsTrigger>
              <TabsTrigger value="performance" className={LINE_TAB_TRIGGER_CLASS}>
                Performance
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="mt-8">
            <OverviewTab propertyId={propertyId} form={form} />
          </TabsContent>
          <TabsContent value="bookings" className="mt-8">
            <BookingsTab bookings={bookings} currency={currency} />
          </TabsContent>
          <TabsContent value="reviews" className="mt-8">
            <ReviewsTab reviews={reviews} />
          </TabsContent>
          <TabsContent value="performance" className="mt-8">
            <PerformanceTab
              bookings={bookings}
              rating={summary?.rating}
              reviewCount={reviewCount}
              currency={currency}
            />
          </TabsContent>
        </Tabs>
      </>
    );
  }

  return (
    <div className={cn(GUEST_PAGE_CLASS, "pt-5 lg:pt-7")}>
      <TopBar />
      {body}
    </div>
  );
}
