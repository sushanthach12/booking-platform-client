"use client";

import { API_CONSTANTS, apiUrl } from "@/domain/constants/api.constant";
import type { GuestProfile } from "@/domain/entities";
import { parseApiError } from "@/domain/http";
import { getJsonHeaders } from "@/lib/utils/auth-headers";
import { useCallback, useState } from "react";

export function useProfile(initialProfile: GuestProfile) {
  const [profile, setProfile] = useState<GuestProfile>(initialProfile);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateProfile = useCallback(
    async (updates: Partial<GuestProfile>): Promise<boolean> => {
      setSaving(true);
      setError(null);
      try {
        const body: Record<string, string> = {};
        if (updates.firstName !== undefined || updates.lastName !== undefined) {
          const first = updates.firstName ?? profile.firstName;
          const last = updates.lastName ?? profile.lastName;
          body.name = `${first} ${last}`.trim();
        }
        if (updates.phone !== undefined) body.phone = updates.phone;
        if (updates.bio !== undefined) body.bio = updates.bio;

        const res = await fetch(apiUrl(API_CONSTANTS.ENDPOINTS.USERS.ME), {
          method: "PATCH",
          headers: getJsonHeaders(),
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          const msg = await parseApiError(res, "Failed to update profile");
          setError(msg);
          return false;
        }
        setProfile((p) => ({ ...p, ...updates }));
        return true;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to update profile";
        setError(msg);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [profile.firstName, profile.lastName],
  );

  return { profile, setProfile, saving, error, updateProfile };
}

/** Editable subset of the profile; mirrors the keys PATCH /users/me accepts. */
export interface ProfileFormValues {
  firstName: string;
  lastName: string;
  phone: string;
  bio: string;
}

/** Max bio length shown in the counter; keep in step with the backend DTO. */
export const BIO_MAX_LENGTH = 500;

function toFormValues(p: GuestProfile): ProfileFormValues {
  return {
    firstName: p.firstName,
    lastName: p.lastName,
    phone: p.phone,
    bio: p.bio,
  };
}

/**
 * Inline profile form: a draft held against the saved profile, with dirty
 * tracking, discard, and a save that only sends the fields that changed.
 */
export function useProfileForm(initialProfile: GuestProfile) {
  const { profile, saving, error, updateProfile } = useProfile(initialProfile);
  const [draft, setDraft] = useState<ProfileFormValues>(() =>
    toFormValues(initialProfile),
  );

  const saved = toFormValues(profile);
  const changed = (Object.keys(draft) as (keyof ProfileFormValues)[]).filter(
    (key) => draft[key].trim() !== saved[key].trim(),
  );
  const isDirty = changed.length > 0;
  const firstNameMissing = draft.firstName.trim() === "";

  const setField = useCallback(
    <K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]) =>
      setDraft((d) => ({ ...d, [key]: value })),
    [],
  );

  const discard = useCallback(
    () => setDraft(toFormValues(profile)),
    [profile],
  );

  /** Persists changed fields; resolves true when the save succeeded. */
  const save = useCallback(async (): Promise<boolean> => {
    if (!isDirty || firstNameMissing) return false;
    const updates: Partial<GuestProfile> = {};
    for (const key of changed) updates[key] = draft[key].trim();
    const ok = await updateProfile(updates);
    if (ok) setDraft((d) => ({ ...d, ...updates }));
    return ok;
  }, [changed, draft, firstNameMissing, isDirty, updateProfile]);

  return {
    profile,
    draft,
    setField,
    isDirty,
    firstNameMissing,
    saving,
    error,
    save,
    discard,
  };
}
