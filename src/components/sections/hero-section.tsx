"use client";

import { HeroSearchBar } from "@/components/shared/hero-search-bar";
import type { PropertyEntity } from "@/domain/entities";
import Image from "next/image";
import Link from "next/link";

const PLACEHOLDER_IMAGE = "/next.svg";

const TRUST_CAPABILITIES = [
  "Book directly with hosts",
  "Pay in INR",
  "No hidden fees",
] as const;

/**
 * Fixed polaroid placements for the hero stack. Real featured properties from
 * the homepage API are mapped onto these slots (up to three) — no demo data.
 */
const POLAROID_SLOTS = [
  {
    style: {
      top: "40px",
      right: "220px",
      width: "280px",
      transform: "rotate(-7deg)",
      padding: "12px 12px 36px",
      boxShadow: "0 24px 48px -16px rgba(42,59,46,0.20), 0 1px 0 rgba(42,59,46,0.06)",
      zIndex: 1,
    },
    aspectRatio: "4/5",
    sizes: "280px",
    captionSize: "17px",
    showPrice: false,
  },
  {
    style: {
      top: "0",
      right: "0",
      width: "320px",
      transform: "rotate(4deg)",
      padding: "14px 14px 44px",
      boxShadow: "0 28px 56px -16px rgba(42,59,46,0.28), 0 1px 0 rgba(42,59,46,0.08)",
      zIndex: 2,
    },
    aspectRatio: "4/5",
    sizes: "320px",
    captionSize: "19px",
    showPrice: true,
  },
  {
    style: {
      bottom: "0",
      right: "170px",
      width: "230px",
      transform: "rotate(-3deg)",
      padding: "10px 10px 32px",
      boxShadow: "0 20px 40px -16px rgba(42,59,46,0.18), 0 1px 0 rgba(42,59,46,0.06)",
      zIndex: 3,
    },
    aspectRatio: "5/4",
    sizes: "230px",
    captionSize: "15px",
    showPrice: false,
  },
] as const;

type PolaroidSlot = (typeof POLAROID_SLOTS)[number];

function priceLabel(p: PropertyEntity): string {
  return `₹${Math.round(p.pricing.amount).toLocaleString("en-IN")}`;
}

/** A single featured-property polaroid linking to its detail page. */
function FeaturedPolaroid({
  property,
  slot,
}: {
  property: PropertyEntity;
  slot: PolaroidSlot;
}) {
  const image = property.images?.[0] ?? PLACEHOLDER_IMAGE;
  const location = [property.location.city, property.location.state]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      href={`/properties/${property.id}`}
      className="absolute block bg-white rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      style={{ ...slot.style, textDecoration: "none" }}
    >
      <div
        className="rounded-sm overflow-hidden bg-[#E8E2D5] relative"
        style={{ aspectRatio: slot.aspectRatio }}
      >
        <Image
          src={image}
          alt={property.title}
          fill
          className="object-cover"
          sizes={slot.sizes}
        />
      </div>
      <div
        className="flex items-baseline justify-between gap-2 mt-3"
        style={{ padding: "0 4px" }}
      >
        <p
          className="font-display italic truncate"
          style={{ color: "#2A3B2E", fontSize: slot.captionSize }}
        >
          {property.title}
        </p>
        {slot.showPrice && (
          <p
            className="font-sans font-semibold shrink-0"
            style={{ color: "#2A3B2E", fontSize: "15px" }}
          >
            {priceLabel(property)}
            <span style={{ fontSize: "10px", color: "#6B7A6E", fontWeight: 400 }}>
              /n
            </span>
          </p>
        )}
      </div>
      {location && (
        <p
          className="truncate"
          style={{ padding: "0 4px", color: "#6B7A6E", fontSize: "11px" }}
        >
          {location}
        </p>
      )}
    </Link>
  );
}

export function HeroSection({ featured = [] }: { featured?: PropertyEntity[] }) {
  const polaroids = featured.slice(0, POLAROID_SLOTS.length);
  const hasFeatured = polaroids.length > 0;

  return (
    <section className="bg-background">
      <div
        className={`max-w-360 mx-auto px-6 lg:px-12 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-24 lg:pb-28${
          hasFeatured
            ? " grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-16 items-center"
            : ""
        }`}
      >
        {/* ── Hero content ── */}
        <div className={hasFeatured ? undefined : "max-w-200"}>
          {/* H1 */}
          <h1
            className="font-display font-semibold text-foreground mb-6"
            style={{
              fontSize: "clamp(44px, 6.5vw, 96px)",
              lineHeight: "1",
              letterSpacing: "-0.035em",
            }}
          >
            Find a stay
            <br />
            that feels
            <br />
            like{" "}
            <span
              className="font-display italic"
              style={{ color: "#C2724A", fontWeight: 500 }}
            >
              India
            </span>
            .
          </h1>

          {/* Subcopy */}
          <p
            className="text-[#4A5A4D] mb-10 max-w-120 text-pretty text-base sm:text-lg"
            style={{ lineHeight: "1.6" }}
          >
            Heritage havelis, beach villas and homestays you book directly with
            the host. You pay in INR, and the price you see is the price you pay.
          </p>

          {/* Inline search bar */}
          <div className="max-w-160">
            <HeroSearchBar />
          </div>

          {/* Trust line — capabilities, not numbers */}
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-6 text-[13px] text-muted-foreground">
            {TRUST_CAPABILITIES.map((cap) => (
              <li key={cap} className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <path
                    d="M3 7l3 3 5-6"
                    stroke="#5C8A6B"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* ── Right column: featured-property polaroid stack ── */}
        {hasFeatured && (
          <div className="relative hidden lg:block" style={{ height: "720px" }}>
            {polaroids.map((property, i) => (
              <FeaturedPolaroid
                key={property.id}
                property={property}
                slot={POLAROID_SLOTS[i]}
              />
            ))}

            {/* Handwritten annotation */}
            <div
              className="absolute"
              style={{ top: "480px", right: "430px", transform: "rotate(-6deg)", zIndex: 4 }}
              aria-hidden
            >
              <p
                className="font-display italic text-right"
                style={{ color: "#C2724A", fontSize: "18px", lineHeight: "1.2", maxWidth: "160px" }}
              >
                a few hand-picked
                <br />
                stays for you →
              </p>
              <svg
                width="80"
                height="40"
                viewBox="0 0 80 40"
                fill="none"
                style={{ position: "absolute", right: "-68px", top: "36px" }}
              >
                <path
                  d="M2 4c20 0 50 18 72 32"
                  stroke="#C2724A"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M68 28l8 8-10 2"
                  stroke="#C2724A"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
