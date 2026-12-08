import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type FormSectionProps = {
  title: string;
  /** One line on what the fields are for. */
  description?: string;
  className?: string;
  children: ReactNode;
};

/**
 * A block of a long form: title and description on the left, fields on the
 * right (stacked on small screens). Put several inside a `divide-y` list.
 */
export function FormSection({ title, description, className, children }: FormSectionProps) {
  return (
    <section className={cn("grid gap-4 py-6 first:pt-0 md:grid-cols-3 md:gap-8", className)}>
      <div className="flex flex-col gap-1">
        <h3 className="text-body font-semibold">{title}</h3>
        {description ? <p className="text-body-sm text-text-muted">{description}</p> : null}
      </div>
      <div className="flex flex-col gap-4 md:col-span-2">{children}</div>
    </section>
  );
}
