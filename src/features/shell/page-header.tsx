import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { routes } from "@/lib/routes";

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  /** Hides the link back to the start page (used on the start page itself). */
  hideBackLink?: boolean;
};

export function PageHeader({ title, description, actions, hideBackLink }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex max-w-prose flex-col gap-2">
        {hideBackLink ? null : (
          <Link
            href={routes.home}
            className="inline-flex items-center gap-1 self-start rounded-sm text-body-sm text-text-muted focus-ring hover:text-text"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Início
          </Link>
        )}
        <h1 className="font-heading text-title font-semibold text-balance">{title}</h1>
        {description ? <p className="text-text-muted">{description}</p> : null}
      </div>
      {actions}
    </header>
  );
}
