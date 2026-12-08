import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * "brand" (green) marks setup pages, such as products and settings.
 * "accent" (pink) marks the pages of the day's work, such as orders and
 * deliveries: the same pink as the new-order badge.
 */
export type PageHeaderTone = "brand" | "accent";

type PageHeaderProps = {
  title: string;
  /** The page's icon, the same as in the menu, so the page is easy to recognize. */
  icon?: LucideIcon;
  tone?: PageHeaderTone;
  /** The menu group the page belongs to, shown small above the title. */
  eyebrow?: string;
  /** One short line of live context, such as today's date. Leave it out when the title says enough. */
  description?: ReactNode;
  /** The page's main button goes last, at the far right. */
  actions?: ReactNode;
  className?: string;
};

const toneClass: Record<PageHeaderTone, string> = {
  brand: "bg-brand-subtle text-brand-text",
  accent: "bg-accent-subtle text-accent-text",
};

/**
 * The top of every page of the panel, like a Notion page: an icon, the title
 * and one line of context on the left, and the actions on the right. It keeps
 * the same height on every page, so nothing jumps when moving between them.
 */
export function PageHeader({
  title,
  icon: Icon,
  tone = "brand",
  eyebrow,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex min-h-(--c-page-header-min-height) flex-wrap items-center justify-between gap-x-6 gap-y-3",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {Icon ? (
          <span
            className={cn(
              "grid size-(--c-page-header-icon-size) shrink-0 place-items-center rounded-lg",
              toneClass[tone],
            )}
            aria-hidden
          >
            <Icon className="size-(--c-page-header-glyph-size)" strokeWidth={1.75} />
          </span>
        ) : null}
        <div className="flex min-w-0 flex-col">
          {eyebrow ? (
            <span className="text-caption font-medium text-text-muted">{eyebrow}</span>
          ) : null}
          <h1 className="tracking-heading truncate text-heading font-semibold">{title}</h1>
          {description ? (
            <p className="truncate text-body-sm text-text-muted first-letter:uppercase">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
