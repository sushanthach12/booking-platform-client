"use client";

import { Home } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { AuthDialog } from "@/components/auth/auth-dialog";
import { Button } from "@/components/ui/button";
import AppLogo from "../shared/app-logo";

/**
 * Shown on /become-host to signed-out visitors. Opens the sign-in dialog
 * straight away and brings them back to this exact URL (draft id included)
 * once they're in, instead of sending them home.
 */
export function HostSignInGate() {
  const [authOpen, setAuthOpen] = useState(true);

  // Send them back to this URL (with any ?draftId) after signing in.
  useEffect(() => {
    sessionStorage.setItem(
      "redirectAfterLogin",
      window.location.pathname + window.location.search,
    );
  }, []);

  const openSignIn = () => setAuthOpen(true);

  return (
    <div className="flex h-screen w-full flex-col bg-card">
      <header className="shrink-0 px-4 py-2">
        <div className="flex h-14 items-center px-6 lg:px-10">
          <AppLogo />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="max-w-md text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-[14px] bg-background-muted text-primary">
            <Home className="size-6" strokeWidth={1.5} aria-hidden />
          </span>
          <h1 className="mt-6 font-display text-2xl font-medium tracking-[-0.015em] text-foreground sm:text-3xl">
            Sign in to list your place
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Listing is free. Sign in or create an account and we&apos;ll bring
            you straight back here to start. You can save and finish later.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button
              onClick={openSignIn}
              className="h-11 w-full rounded-[14px] px-6 text-[15px] font-medium sm:w-auto"
            >
              Sign in to continue
            </Button>
            <Button
              asChild
              variant="ghost"
              className="h-11 w-full rounded-[14px] px-6 text-[15px] font-medium sm:w-auto"
            >
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </main>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  );
}
