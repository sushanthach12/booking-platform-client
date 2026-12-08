"use client";

import { GUEST_PAGE_CLASS, GuestPageHeader } from "@/components/dashboard/guest/guest-page-parts";
import { SidebarToggle } from "@/components/dashboard/sidebar-toggle";
import { Button } from "@/components/ui/button";
import { getAuthUseCase } from "@/domain/di";
import { useAuth } from "@/hooks/use-auth";
import { toastError } from "@/lib/utils/toast";
import {
  BookOpen,
  IndianRupee,
  KeyRound,
  Landmark,
  LifeBuoy,
  LogOut,
  Mail,
  MessageCircle,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SettingsRow, SettingsSection } from "./settings-parts";

/**
 * Host settings: the sign-in email, links to the places where account,
 * payout and help details actually live, and log out. Every row either
 * states a fact or opens a working page.
 */
export function HostSettingsView() {
  const { user } = useAuth();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await getAuthUseCase().logout();
      router.push("/");
      router.refresh();
    } catch (err) {
      toastError(err, "Couldn't log you out. Please try again.");
      setLoggingOut(false);
    }
  }

  return (
    <div className={GUEST_PAGE_CLASS}>
      <div className="flex items-start gap-3">
        <SidebarToggle className="mt-1 -ml-2" />
        <div className="min-w-0 flex-1">
          <GuestPageHeader title="Settings" summary="Your sign-in, payouts and where to get help." />
        </div>
      </div>

      <div className="mt-8 space-y-10">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 gap-y-10 lg:grid-cols-2 xl:grid-cols-3">
          <SettingsSection id="settings-account" title="Account">
            <SettingsRow
              icon={Mail}
              label="Email"
              description={
                <>
                  {user?.email && <span className="block break-all text-foreground">{user.email}</span>}
                  You sign in with this address, so it can&apos;t be changed.
                </>
              }
            />
            <SettingsRow
              icon={UserRound}
              label="Profile"
              description="Your name, phone number and bio"
              href="/dashboard/profile"
            />
            <SettingsRow
              icon={KeyRound}
              label="Password"
              description="We'll email you a link to set a new one"
              href="/forgot-password"
            />
          </SettingsSection>

          <SettingsSection id="settings-hosting" title="Hosting">
            <SettingsRow
              icon={Landmark}
              label="Payout account"
              description="The Indian bank account your earnings are paid into"
              href="/dashboard/host/payouts"
            />
            <SettingsRow
              icon={IndianRupee}
              label="Currency"
              description="Indian rupee (₹). Nightly rates, earnings and payouts are all in INR."
            />
            <SettingsRow
              icon={BookOpen}
              label="How hosting works"
              description="Listing a place, taking bookings and getting paid"
              href="/how-it-works"
            />
          </SettingsSection>

          <SettingsSection id="settings-help" title="Help">
            <SettingsRow
              icon={LifeBuoy}
              label="Help centre"
              description="Answers about listings, reservations and payouts"
              href="/help"
            />
            <SettingsRow
              icon={MessageCircle}
              label="Contact us"
              description="Write to the Stayly team"
              href="/contact"
            />
          </SettingsSection>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-background-muted px-5 py-4">
          <div>
            <p className="text-[15px] font-medium text-foreground">Log out</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              You&apos;ll need to sign in again to manage your listings.
            </p>
          </div>
          <Button
            variant="outline"
            className="h-10 rounded-xl px-4 text-destructive shadow-none hover:bg-destructive/5 hover:text-destructive"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut className="size-4" strokeWidth={1.75} aria-hidden />
            {loggingOut ? "Logging out…" : "Log out"}
          </Button>
        </div>
      </div>
    </div>
  );
}
