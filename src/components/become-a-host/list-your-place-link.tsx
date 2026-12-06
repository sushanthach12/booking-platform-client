"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";

import { AuthDialog } from "@/components/auth/auth-dialog";
import { useAuth } from "@/hooks/use-auth";
import { useAuthGuard } from "@/hooks/use-auth-guard";

const HOST_PATH = "/become-host";

interface ListYourPlaceLinkProps {
  className?: string;
  children?: ReactNode;
}

/**
 * Entry point into host onboarding. Signed-in visitors go straight to
 * /become-host; signed-out visitors stay where they are and get the sign-in
 * dialog, then land on /become-host once they're in.
 */
export function ListYourPlaceLink({
  className,
  children = "List your place",
}: ListYourPlaceLinkProps) {
  const { isAuthenticated } = useAuth();
  const { requireAuth, authOpen, setAuthOpen } = useAuthGuard();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isAuthenticated) return; // let the link navigate
    event.preventDefault();
    requireAuth(HOST_PATH, () => {});
  };

  return (
    <>
      <Link href={HOST_PATH} onClick={handleClick} className={className}>
        {children}
      </Link>
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
