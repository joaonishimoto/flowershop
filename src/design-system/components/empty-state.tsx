import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  /**
   * "md" fills a whole page that has nothing yet. "sm" sits inside a section,
   * such as an empty list on a screen that has other things on it.
   */
  size?: "md" | "sm";
};

/** Shown when there is nothing to list, or when a page fails or is not found. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  size = "md",
}: EmptyStateProps) {
  const small = size === "sm";
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-lg border border-dashed border-border-strong px-6 text-center",
        small ? "gap-3 py-(--c-empty-padding-sm)" : "gap-4 py-(--c-empty-padding-md)",
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-pill bg-brand-subtle text-brand-text",
          small ? "size-(--c-empty-icon-sm)" : "size-(--c-empty-icon-md)",
        )}
      >
        <Icon className={small ? "size-5" : "size-6"} aria-hidden />
      </span>
      <div className="flex max-w-prose flex-col gap-1">
        <h2 className={cn("font-heading font-semibold", small ? "text-body" : "text-heading")}>
          {title}
        </h2>
        <p className={cn("text-text-muted", small && "text-body-sm")}>{description}</p>
      </div>
      {action}
    </div>
  );
}
