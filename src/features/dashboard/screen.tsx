"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Alert } from "@/design-system/components/alert";
import { Button } from "@/design-system/components/button";
import { PageHeader } from "@/design-system/components/page-header";
import { Skeleton } from "@/design-system/components/skeleton";
import { cn } from "@/lib/cn";

import { navItemOf } from "./dashboard-nav";
import { useDashboard } from "./dashboard-provider";

type ScreenProps = {
  title: string;
  /** One short line under the title. Leave it out when the title says enough. */
  description?: string;
  /** Small line above the title. Defaults to the page's menu group. */
  eyebrow?: string;
  actions?: ReactNode;
  /** Lets wide content, such as the order board, use the full width. */
  wide?: boolean;
  children: ReactNode;
};

/** A dashboard page: title, actions, and the loading and error states every screen shares. */
export function Screen({ title, description, eyebrow, actions, wide, children }: ScreenProps) {
  const { loading, failed, retry } = useDashboard();
  const page = navItemOf(usePathname());

  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8",
        wide ? "" : "max-w-content",
      )}
    >
      <PageHeader
        title={title}
        icon={page?.icon}
        tone={page?.tone}
        eyebrow={eyebrow ?? page?.section}
        description={description}
        actions={loading || failed ? null : actions}
      />
      {failed ? (
        <Alert
          tone="danger"
          title="Não foi possível carregar os dados da loja"
          action={
            <Button variant="secondary" size="sm" onClick={retry}>
              Tentar de novo
            </Button>
          }
        >
          Verifique a conexão e tente de novo.
        </Alert>
      ) : loading ? (
        <div className="flex flex-col gap-3" aria-busy="true" aria-label="Carregando">
          <Skeleton className="h-24" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
      ) : (
        children
      )}
    </div>
  );
}

type SectionProps = { title: string; action?: ReactNode; className?: string; children: ReactNode };

/** A titled block inside a screen. */
export function Section({ title, action, className, children }: SectionProps) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-body-sm font-semibold text-text-muted">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
