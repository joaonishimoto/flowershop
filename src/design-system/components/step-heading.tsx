import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type StepHeadingProps = {
  step: number;
  title: string;
  /** Turns the number into a check, so a glance shows what is still missing. */
  done?: boolean;
  /** Something small on the right, such as a shortcut or a count. */
  aside?: ReactNode;
  id?: string;
};

/** Heading of a numbered part of a form: a round marker, the title and an optional aside. */
export function StepHeading({ step, title, done = false, aside, id }: StepHeadingProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden
        className={cn(
          "flex size-(--c-step-marker-size) shrink-0 items-center justify-center rounded-full text-caption font-bold tabular-nums transition-colors duration-base",
          done ? "bg-brand text-on-brand" : "bg-brand-subtle text-brand-text",
        )}
      >
        {done ? <Check className="size-3.5" strokeWidth={3} /> : step}
      </span>
      <h3 id={id} className="min-w-0 flex-1 text-body font-semibold">
        {title}
        {done ? <span className="sr-only"> (pronto)</span> : null}
      </h3>
      {aside}
    </div>
  );
}
