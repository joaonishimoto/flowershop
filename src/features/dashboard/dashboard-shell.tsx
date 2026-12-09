"use client";

import { ChevronsUpDown, ExternalLink } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Avatar } from "@/design-system/components/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import { AppShell, NavFooterLink } from "@/features/shell/app-shell";
import { routes } from "@/lib/routes";

import { CommandSearch } from "./command-search";
import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { navItems } from "./dashboard-nav";
import { useNewOrderAlert } from "./new-order-alert";
import { TopBar } from "./top-bar";

/** The screens used all day, which stay on the phone's bottom bar. */
const mobileBar = [routes.dashboard, routes.dashboardOrders, routes.dashboardDeliveries];

function StoreSwitcher() {
  const { stores, store } = useDashboard();
  const setStoreId = useDashboardStore((state) => state.setStoreId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-2 rounded-md p-2 text-left focus-ring transition-colors duration-fast hover:bg-surface-sunken">
        <Avatar name={store.name} size="sm" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body-sm font-semibold">{store.name}</span>
          <span className="truncate text-caption text-text-muted">{store.city}</span>
        </span>
        <span className="sr-only">Trocar de loja</span>
        <ChevronsUpDown className="size-4 shrink-0 text-text-muted" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {stores.map((item) => (
          <DropdownMenuItem key={item.id} onSelect={() => setStoreId(item.id)}>
            <Avatar name={item.name} size="sm" />
            {item.name}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={routes.signIn}>Sair</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Frame of the dashboard, with the store switcher and the store's navigation. */
export function DashboardShell({ children }: { children: ReactNode }) {
  const { orders, store, loading } = useDashboard();
  const markFirstStep = useDashboardStore((state) => state.markFirstStep);
  useNewOrderAlert(store.id, orders, loading);

  // Each count is work waiting on that screen.
  const counts: Record<string, { value: number; label: string }> = {
    [routes.dashboardOrders]: {
      value: orders.filter((order) => order.status === "new").length,
      label: "novos",
    },
    [routes.dashboardDeliveries]: {
      value: orders.filter((order) => order.status === "ready").length,
      label: "prontos para sair",
    },
  };

  return (
    <AppShell
      navLabel="Painel"
      identity={<StoreSwitcher />}
      items={navItems.map((item) => ({ ...item, count: counts[item.href] }))}
      mobileBar={mobileBar}
      topBar={(compact) => <TopBar compact={compact} />}
      navFooter={
        <span onClick={() => markFirstStep(store.id, "storefrontOpened")}>
          <NavFooterLink href={routes.storefront(store.slug)} icon={ExternalLink} external>
            Ver a vitrine
          </NavFooterLink>
        </span>
      }
    >
      {children}
      <CommandSearch />
    </AppShell>
  );
}
