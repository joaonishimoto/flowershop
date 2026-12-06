"use client";

import { ArrowLeft, CreditCard, Palette, Store } from "lucide-react";
import type { ReactNode } from "react";

import { Avatar } from "@/design-system/components/avatar";
import { AppShell, NavFooterLink, type NavItem } from "@/features/shell/app-shell";
import { routes } from "@/lib/routes";

const items: NavItem[] = [
  { href: routes.admin, label: "Lojas", icon: Store, exact: true },
  { href: routes.adminPlans, label: "Planos", icon: CreditCard },
  { href: routes.designSystem, label: "Design system", icon: Palette },
];

/** Frame of the platform team's area. */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AppShell
      navLabel="Super admin"
      identity={
        <div className="flex items-center gap-2 p-2">
          <Avatar name="Flowershop" size="sm" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-body-sm font-semibold">Flowershop</span>
            <span className="truncate text-caption text-text-muted">Super admin</span>
          </span>
        </div>
      }
      items={items}
      navFooter={
        <NavFooterLink href={routes.home} icon={ArrowLeft}>
          Voltar ao início
        </NavFooterLink>
      }
    >
      {children}
    </AppShell>
  );
}

type AdminScreenProps = { title: string; description?: string; children: ReactNode };

export function AdminScreen({ title, description, children }: AdminScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col">
        <h1 className="text-heading font-semibold">{title}</h1>
        {description ? <p className="text-body-sm text-text-muted">{description}</p> : null}
      </header>
      {children}
    </div>
  );
}
