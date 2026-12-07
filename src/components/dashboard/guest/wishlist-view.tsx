"use client";

import { Button } from "@/components/ui/button";
import { useWishlist } from "@/domain/hooks/dashboard/use-wishlist";
import { toastError } from "@/lib/utils/toast";
import { CloudOff, Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  GUEST_CARD_FIRST_ROW,
  GUEST_CARD_GRID_CLASS,
  GUEST_PAGE_CLASS,
  GUEST_PRIMARY_BUTTON_CLASS,
  GuestEmptyState,
  GuestPageHeader,
} from "./guest-page-parts";
import { WishlistCard, WishlistCardSkeleton } from "./wishlist-card";

/** Guest dashboard wishlist: saved stays as a full-width card grid. */
export function WishlistView() {
  const { items, loading, error, removeFromWishlist, refetch } = useWishlist();
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function handleRemove(propertyId: string) {
    setRemovingId(propertyId);
    try {
      await removeFromWishlist(propertyId);
    } catch (err) {
      toastError(err, "Couldn't remove this stay. Please try again.");
    } finally {
      setRemovingId(null);
    }
  }

  const summary =
    !loading && !error && items.length > 0
      ? `${items.length} saved ${items.length === 1 ? "stay" : "stays"}`
      : undefined;

  let content: React.ReactNode;
  if (loading) {
    content = (
      <div className={GUEST_CARD_GRID_CLASS} aria-busy>
        {Array.from({ length: 6 }, (_, i) => (
          <WishlistCardSkeleton key={i} />
        ))}
      </div>
    );
  } else if (error) {
    content = (
      <GuestEmptyState
        icon={CloudOff}
        title="Your wishlist didn't load"
        description={error}
        action={
          <Button variant="outline" className="h-11 rounded-xl px-5" onClick={refetch}>
            Try again
          </Button>
        }
      />
    );
  } else if (items.length === 0) {
    content = (
      <GuestEmptyState
        icon={Heart}
        title="Nothing saved yet"
        description="Tap the heart on any stay to keep it here while you decide."
        action={
          <Button asChild className={GUEST_PRIMARY_BUTTON_CLASS}>
            <Link href="/search">Explore stays</Link>
          </Button>
        }
      />
    );
  } else {
    content = (
      <div className={GUEST_CARD_GRID_CLASS}>
        {items.map((item, i) => (
          <WishlistCard
            key={item.propertyId}
            item={item}
            eager={i < GUEST_CARD_FIRST_ROW}
            removing={removingId === item.propertyId}
            onRemove={handleRemove}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={GUEST_PAGE_CLASS}>
      <GuestPageHeader title="Wishlist" summary={summary} />
      <section className="mt-8 flex-1" aria-live="polite">
        {content}
      </section>
    </div>
  );
}
