import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
};

/** Shown when there is nothing to list, or when a page fails or is not found. */
export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-border-strong px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-brand-subtle text-brand-text">
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="flex max-w-prose flex-col gap-1">
        <h2 className="font-heading text-heading font-semibold">{title}</h2>
        <p className="text-text-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}
