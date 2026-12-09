import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * A block of analysis: what it is about, the one thing it says in a sentence,
 * and the numbers behind it. The sentence is the point; the chart backs it up.
 */
export function InsightCard({
  title,
  insight,
  children,
  className,
}: {
  title: string;
  /** The conclusion, in plain words: "Sexta e sábado somam 35% dos pedidos." */
  insight?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-surface p-(--c-card-padding)",
        className,
      )}
    >
      <div className="flex flex-col gap-0.5">
        <h3 className="text-body-sm font-semibold text-text-muted">{title}</h3>
        {insight ? <p className="text-body font-medium text-pretty">{insight}</p> : null}
      </div>
      {children}
    </section>
  );
}
