import { cn } from "@/lib/utils";

export interface EditStep {
  key: string;
  title: string;
}

interface EditStepNavProps {
  steps: readonly EditStep[];
  current: number;
  disabled?: boolean;
  onSelect: (index: number) => void;
}

/**
 * Section switcher for editing a listing: a quiet vertical list beside the
 * form on large screens, a scrollable row of chips above it on smaller ones.
 * Every section is reachable at any time; the current one is marked.
 */
export function EditStepNav({ steps, current, disabled, onSelect }: EditStepNavProps) {
  return (
    <nav aria-label="Listing sections" className="lg:sticky lg:top-8 lg:self-start">
      <ol className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-hide sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0">
        {steps.map((step, i) => {
          const active = i === current;
          return (
            <li key={step.key} className="shrink-0">
              <button
                type="button"
                disabled={disabled}
                aria-current={active ? "step" : undefined}
                onClick={() => onSelect(i)}
                className={cn(
                  "flex items-center gap-3 whitespace-nowrap text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait",
                  // Chips below lg, full-width rows at lg.
                  "h-9 rounded-full px-3.5 lg:h-11 lg:w-full lg:rounded-[14px] lg:px-3",
                  active
                    ? "bg-primary text-primary-foreground lg:bg-background-muted lg:text-foreground"
                    : "bg-background-muted text-muted-foreground hover:text-foreground lg:bg-transparent lg:hover:bg-background-muted",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "hidden size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums lg:inline-flex",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-muted-foreground",
                  )}
                >
                  {i + 1}
                </span>
                <span className={cn(active && "font-semibold")}>{step.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
