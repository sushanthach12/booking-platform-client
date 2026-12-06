"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * One settings row: title and description on the left, fields on the right
 * (stacked below `lg`). Rows are separated by a hairline, not boxed in cards.
 */
export function ProfileFormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-5 border-t border-border py-8 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-12 lg:py-10">
      <div>
        <h2 className="font-display text-lg font-medium tracking-[-0.015em] text-foreground">
          {title}
        </h2>
        <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="max-w-xl space-y-5">{children}</div>
    </section>
  );
}

/** Shared field chrome so every input on the page has the same height and corner. */
export const FIELD_CLASS =
  "h-11 rounded-xl border-input bg-background px-3.5 text-[15px] shadow-none";

/**
 * Bottom bar that appears only while the form has unsaved edits. Sticks to the
 * bottom of the dashboard's scroll area so Save stays reachable on long pages.
 */
export function ProfileSaveBar({
  visible,
  saving,
  error,
  canSave,
  onDiscard,
}: {
  visible: boolean;
  saving: boolean;
  error: string | null;
  canSave: boolean;
  onDiscard: () => void;
}) {
  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "sticky bottom-0 z-10 border-t border-border bg-background/95 backdrop-blur-md transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
      )}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
        <p
          role={error ? "alert" : "status"}
          className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}
        >
          {error ?? "You have unsaved changes"}
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            className="h-10 rounded-xl px-4 text-sm font-medium"
            disabled={saving}
            tabIndex={visible ? 0 : -1}
            onClick={onDiscard}
          >
            Discard
          </Button>
          <Button
            type="submit"
            className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-dark"
            disabled={saving || !canSave}
            tabIndex={visible ? 0 : -1}
          >
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
