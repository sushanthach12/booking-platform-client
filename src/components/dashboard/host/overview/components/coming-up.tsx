import { format, isToday, isTomorrow } from "date-fns";
import { LogIn, LogOut } from "lucide-react";
import type { UpcomingEvent } from "../utils/overview-metrics";
import { OverviewPanelHeading } from "./overview-panel";

function dayLabel(date: Date): string {
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  return format(date, "EEEE, d MMM");
}

/** Events grouped by day, keeping their order. */
function byDay(events: UpcomingEvent[]): { label: string; events: UpcomingEvent[] }[] {
  const groups: { label: string; events: UpcomingEvent[] }[] = [];
  for (const e of events) {
    const label = dayLabel(e.date);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.events.push(e);
    else groups.push({ label, events: [e] });
  }
  return groups;
}

/** Arrivals and departures over the next seven days, grouped by day. Not tied to the period filter. */
export function ComingUp({ events }: { events: UpcomingEvent[] }) {
  return (
    <section aria-labelledby="overview-coming-up">
      <OverviewPanelHeading id="overview-coming-up" title="This week" meta="Next 7 days" />
      <div className="rounded-[22px] border border-border bg-card p-5">
        {events.length === 0 ? (
          <div className="py-4 text-center">
            <p className="font-medium text-foreground">A quiet week</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              No guests arrive or leave in the next 7 days.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {byDay(events).map((group) => (
              <div key={group.label}>
                <h3 className="text-xs font-semibold text-muted-foreground">{group.label}</h3>
                <ul className="mt-2.5 space-y-3">
                  {group.events.map((e) => {
                    const arriving = e.type === "check-in";
                    const Icon = arriving ? LogIn : LogOut;
                    return (
                      <li key={e.id} className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background-muted text-foreground">
                          <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[15px] text-foreground">
                            <span className="font-medium">{e.guestName}</span>{" "}
                            {arriving ? "checks in" : "checks out"}
                          </p>
                          <p className="truncate text-sm text-muted-foreground">{e.propertyName}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
