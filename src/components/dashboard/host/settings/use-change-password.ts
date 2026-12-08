"use client";

import { getAuthUseCase } from "@/domain/di";
import { useCallback, useState } from "react";

export const MIN_PASSWORD_LENGTH = 8;

export interface PasswordDraft {
  current: string;
  next: string;
  confirm: string;
}

export type PasswordFieldErrors = Partial<Record<keyof PasswordDraft, string>>;

/** Client-side checks that mirror the API's rules, so most mistakes never leave the form. */
export function validatePasswordDraft(d: PasswordDraft): PasswordFieldErrors {
  const errors: PasswordFieldErrors = {};
  if (!d.current) errors.current = "Enter your current password.";
  if (d.next.length < MIN_PASSWORD_LENGTH) {
    errors.next = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (d.next === d.current) {
    errors.next = "Choose a password that's different from your current one.";
  }
  if (!errors.next && d.confirm !== d.next) errors.confirm = "This doesn't match the new password.";
  return errors;
}

/**
 * Changes the signed-in user's password through the auth use case. Holds the
 * saving flag and the server's message when the change is refused (wrong
 * current password, Google-only account).
 */
export function useChangePassword() {
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const change = useCallback(async (current: string, next: string): Promise<boolean> => {
    setSaving(true);
    setServerError(null);
    try {
      await getAuthUseCase().changePassword(current, next);
      return true;
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "We couldn't change your password. Try again.");
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  const clearServerError = useCallback(() => setServerError(null), []);

  return { saving, serverError, change, clearServerError };
}
