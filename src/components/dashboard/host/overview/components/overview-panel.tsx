/** Section heading used across the overview: display-face title, quiet meta, optional action. */
export function OverviewPanelHeading({
  id,
  title,
  meta,
  action,
}: {
  id: string;
  title: string;
  meta?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 id={id} className="flex items-baseline gap-2.5 font-display text-xl font-medium tracking-[-0.015em] text-foreground">
        {title}
        {meta && <span className="font-sans text-sm font-normal tracking-normal text-muted-foreground">{meta}</span>}
      </h2>
      {action}
    </div>
  );
}
