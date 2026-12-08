"use client";

import { FIELD_CLASS } from "@/components/dashboard/guest/profile-form-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toastSuccess } from "@/lib/utils/toast";
import { KeyRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SettingsRow } from "../settings-parts";
import {
  MIN_PASSWORD_LENGTH,
  useChangePassword,
  validatePasswordDraft,
  type PasswordDraft,
  type PasswordFieldErrors,
} from "./use-change-password";

const EMPTY: PasswordDraft = { current: "", next: "", confirm: "" };

const FIELDS: {
  key: keyof PasswordDraft;
  label: string;
  autoComplete: string;
  hint?: string;
}[] = [
  { key: "current", label: "Current password", autoComplete: "current-password" },
  {
    key: "next",
    label: "New password",
    autoComplete: "new-password",
    hint: `At least ${MIN_PASSWORD_LENGTH} characters`,
  },
  { key: "confirm", label: "Confirm new password", autoComplete: "new-password" },
];

/**
 * Password row in Settings. Closed, it offers "Change"; open, it shows an
 * inline form that needs the current password. Anyone who has forgotten it
 * is pointed to the email reset flow instead.
 */
export function PasswordSettingsRow() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<PasswordDraft>(EMPTY);
  const [errors, setErrors] = useState<PasswordFieldErrors>({});
  const { saving, serverError, change, clearServerError } = useChangePassword();

  function close() {
    setOpen(false);
    setDraft(EMPTY);
    setErrors({});
    clearServerError();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validatePasswordDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (await change(draft.current, draft.next)) {
      toastSuccess("Password changed. Use the new one next time you sign in.");
      close();
    }
  }

  if (!open) {
    return (
      <SettingsRow
        icon={KeyRound}
        label="Password"
        description="Change the password you sign in with"
        action={
          <Button variant="outline" className="h-9 shrink-0 rounded-xl px-4 shadow-none" onClick={() => setOpen(true)}>
            Change
          </Button>
        }
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="px-5 py-4" aria-labelledby="change-password-heading">
      <div className="flex items-center gap-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background-muted text-foreground">
          <KeyRound className="size-4" strokeWidth={1.75} aria-hidden />
        </span>
        <h3 id="change-password-heading" className="text-[15px] font-medium text-foreground">
          Change password
        </h3>
      </div>

      <div className="mt-4 space-y-4">
        {FIELDS.map((f) => {
          const id = `password-${f.key}`;
          const error = errors[f.key];
          const describedBy = error ? `${id}-error` : f.hint ? `${id}-hint` : undefined;
          return (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={id} className="text-sm font-medium text-foreground">
                {f.label}
              </Label>
              <Input
                id={id}
                type="password"
                autoComplete={f.autoComplete}
                autoFocus={f.key === "current"}
                value={draft[f.key]}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, [f.key]: e.target.value }));
                  if (error) setErrors((prev) => ({ ...prev, [f.key]: undefined }));
                  if (serverError) clearServerError();
                }}
                aria-invalid={!!error}
                aria-describedby={describedBy}
                className={cn(FIELD_CLASS, error && "border-destructive")}
              />
              {error ? (
                <p id={`${id}-error`} className="text-[13px] text-destructive">
                  {error}
                </p>
              ) : (
                f.hint && (
                  <p id={`${id}-hint`} className="text-[13px] text-muted-foreground">
                    {f.hint}
                  </p>
                )
              )}
            </div>
          );
        })}
      </div>

      {serverError && (
        <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {serverError}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button type="submit" className="h-10 rounded-xl px-4" disabled={saving}>
          {saving ? "Saving…" : "Save password"}
        </Button>
        <Button type="button" variant="ghost" className="h-10 rounded-xl px-4" onClick={close} disabled={saving}>
          Cancel
        </Button>
      </div>

      <p className="mt-4 text-[13px] text-muted-foreground">
        Forgot your current password?{" "}
        <Link
          href="/forgot-password"
          className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
        >
          Reset it by email
        </Link>
      </p>
    </form>
  );
}
