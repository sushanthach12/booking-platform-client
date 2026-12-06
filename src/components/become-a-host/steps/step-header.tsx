interface StepHeaderProps {
  title: string;
  description: React.ReactNode;
}

/** Title and one-line explainer at the top of each wizard step. */
export function StepHeader({ title, description }: StepHeaderProps) {
  return (
    <div className="mb-8 md:mb-10">
      <h2 className="mb-2 text-balance font-display text-[clamp(26px,3vw,34px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
        {title}
      </h2>
      <p className="max-w-[60ch] text-pretty text-base leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
