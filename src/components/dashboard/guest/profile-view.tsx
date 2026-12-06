"use client";

import { PhoneInput } from "@/components/shared/phone-input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { GuestProfile } from "@/domain/entities";
import { BIO_MAX_LENGTH, useProfileForm } from "@/domain/hooks/dashboard/use-profile";
import { toastSuccess } from "@/lib/utils/toast";
import { format, isValid, parseISO } from "date-fns";
import { CalendarDays, MapPin, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { FIELD_CLASS, ProfileFormSection, ProfileSaveBar } from "./profile-form-parts";

const ICON_STROKE = 1.75;
const LABEL_CLASS = "text-sm font-medium text-foreground";

function getInitials(first: string, last: string) {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase() || "?";
}

function formatMemberSince(iso: string): string | null {
  const date = parseISO(iso);
  return isValid(date) ? format(date, "MMMM yyyy") : null;
}

/**
 * Guest dashboard profile. A single page with inline fields: edits are held as
 * a draft and saved together from the bar that appears once something changes.
 */
export function ProfileView({ profile: initialProfile }: { profile: GuestProfile }) {
  const form = useProfileForm(initialProfile);
  const { profile, draft, setField, isDirty, firstNameMissing } = form;
  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || "Guest";
  const memberSince = formatMemberSince(profile.memberSince);

  // Warn before a reload or tab close drops unsaved edits.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (await form.save()) toastSuccess("Profile updated");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-full flex-col">
      <div className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 sm:px-8 lg:py-12">
        <h1 className="font-display text-[clamp(28px,3vw,36px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
          Profile
        </h1>

        {/* Identity */}
        <div className="mt-8 flex items-center gap-5 pb-8 sm:gap-6 lg:pb-10">
          <Avatar className="size-16 shrink-0 sm:size-20">
            <AvatarImage src={profile.avatarUrl ?? undefined} alt={fullName} />
            <AvatarFallback className="bg-primary-subtle font-display text-xl font-medium text-primary-dark sm:text-2xl">
              {getInitials(profile.firstName, profile.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <p className="truncate font-display text-xl font-medium tracking-[-0.02em] text-foreground sm:text-2xl">
                {fullName}
              </p>
              {profile.isVerified && (
                <Badge
                  variant="outline"
                  className="gap-1 rounded-full border-transparent bg-primary-subtle/60 px-2.5 py-0.5 text-xs font-medium text-primary-dark"
                >
                  <ShieldCheck className="size-3.5" strokeWidth={ICON_STROKE} aria-hidden />
                  Verified
                </Badge>
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              {profile.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" strokeWidth={ICON_STROKE} aria-hidden />
                  {profile.location}
                </span>
              )}
              {memberSince && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4" strokeWidth={ICON_STROKE} aria-hidden />
                  Member since {memberSince}
                </span>
              )}
            </div>
          </div>
        </div>

        <ProfileFormSection title="Name" description="How your name appears on your bookings.">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="firstName" className={LABEL_CLASS}>First name</Label>
              <Input
                id="firstName"
                autoComplete="given-name"
                value={draft.firstName}
                onChange={(e) => setField("firstName", e.target.value)}
                aria-invalid={firstNameMissing}
                aria-describedby={firstNameMissing ? "firstName-error" : undefined}
                className={FIELD_CLASS}
              />
              {firstNameMissing && (
                <p id="firstName-error" className="text-[13px] text-destructive">
                  Enter your first name.
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className={LABEL_CLASS}>Last name</Label>
              <Input
                id="lastName"
                autoComplete="family-name"
                value={draft.lastName}
                onChange={(e) => setField("lastName", e.target.value)}
                className={FIELD_CLASS}
              />
            </div>
          </div>
        </ProfileFormSection>

        <ProfileFormSection title="Contact" description="Where we reach you about your bookings.">
          <div className="space-y-2">
            <Label htmlFor="email" className={LABEL_CLASS}>Email</Label>
            <Input
              id="email"
              type="email"
              value={profile.email}
              readOnly
              aria-describedby="email-hint"
              className={`${FIELD_CLASS} bg-background-muted text-muted-foreground`}
            />
            <p id="email-hint" className="text-[13px] text-muted-foreground">
              Your sign-in email can&apos;t be changed here.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone" className={LABEL_CLASS}>Phone number</Label>
            <PhoneInput
              id="phone"
              value={draft.phone}
              onChange={(phone) => setField("phone", phone)}
              className="h-11 rounded-xl"
              triggerClassName="pl-3.5 pr-3 text-[15px]"
              inputClassName="px-3.5 text-[15px]"
            />
          </div>
        </ProfileFormSection>

        <ProfileFormSection title="About you" description="A few lines so hosts know who's staying.">
          <div className="space-y-2">
            <Label htmlFor="bio" className={LABEL_CLASS}>Bio</Label>
            <Textarea
              id="bio"
              rows={5}
              maxLength={BIO_MAX_LENGTH}
              value={draft.bio}
              onChange={(e) => setField("bio", e.target.value)}
              placeholder="Where you're from, how you like to travel…"
              className="min-h-36 resize-none rounded-xl px-3.5 py-3 text-[15px] leading-relaxed shadow-none"
            />
            <p className="text-right text-[13px] tabular-nums text-muted-subtle">
              {draft.bio.length}/{BIO_MAX_LENGTH}
            </p>
          </div>
        </ProfileFormSection>
      </div>

      <ProfileSaveBar
        visible={isDirty}
        saving={form.saving}
        error={form.error}
        canSave={!firstNameMissing}
        onDiscard={form.discard}
      />
    </form>
  );
}
