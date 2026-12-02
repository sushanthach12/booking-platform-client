"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export interface InfoSection {
  /** Stable id used as the accordion item value. */
  id: string;
  /** Heading shown on the trigger row. */
  title: string;
  /** Body paragraphs rendered in order. */
  body?: string[];
  /** Optional bullet list rendered after the paragraphs. */
  bullets?: string[];
}

interface InfoAccordionProps {
  sections: InfoSection[];
  /** Item id to open on first paint. Defaults to the first section. */
  defaultOpenId?: string;
}

/** Card-styled accordion used across the legal/help pages. */
export function InfoAccordion({ sections, defaultOpenId }: InfoAccordionProps) {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={defaultOpenId ?? sections[0]?.id}
      className="flex flex-col gap-2.5"
    >
      {sections.map((section) => (
        <AccordionItem
          key={section.id}
          id={section.id}
          value={section.id}
          className="scroll-mt-28 overflow-hidden rounded-2xl border border-border bg-card px-5 transition-colors hover:border-foreground/20 md:px-6"
        >
          <AccordionTrigger className="items-center py-4.5 text-base font-medium text-foreground hover:no-underline">
            {section.title}
          </AccordionTrigger>

          <AccordionContent className="pb-5 md:pr-10">
            <div className="flex max-w-[68ch] flex-col gap-3 text-[15px] leading-relaxed text-muted-foreground">
              {section.body?.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}

              {section.bullets?.length ? (
                <ul className="flex flex-col gap-1.5">
                  {section.bullets.map((bullet, i) => (
                    <li key={i} className="flex gap-3">
                      <span
                        aria-hidden
                        className="mt-[0.6em] size-1 shrink-0 rounded-full bg-foreground/40"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
