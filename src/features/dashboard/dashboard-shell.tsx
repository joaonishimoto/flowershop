"use client";

import {
  ChevronsUpDown,
  ClipboardList,
  ExternalLink,
  Flower2,
  LayoutDashboard,
  Scissors,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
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
import { AppShell, NavFooterLink, type NavItem } from "@/features/shell/app-shell";
import { routes } from "@/lib/routes";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";

const navItems: NavItem[] = [
  { href: routes.dashboard, label: "Visão geral", icon: LayoutDashboard, exact: true },
  { href: routes.dashboardOrders, label: "Pedidos", icon: ClipboardList },
  { href: routes.dashboardProduction, label: "Produção", icon: Scissors },
  { href: routes.dashboardProducts, label: "Produtos", icon: Flower2 },
  { href: routes.dashboardCustomers, label: "Clientes", icon: Users },
  { href: routes.dashboardCash, label: "Caixa", icon: Wallet },
  { href: routes.dashboardSettings, label: "Configurações", icon: Settings },
];

function StoreSwitcher() {
  const { stores, store } = useDashboard();
  const setStoreId = useDashboardStore((state) => state.setStoreId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex w-full items-center gap-2 rounded-md p-2 text-left focus-ring transition-colors duration-fast hover:bg-surface-sunken"
        aria-label={`Loja atual: ${store.name}. Trocar de loja`}
      >
        <Avatar name={store.name} size="sm" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body-sm font-semibold">{store.name}</span>
          <span className="truncate text-caption text-text-muted">{store.city}</span>
        </span>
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
  const { orders, store } = useDashboard();
  const newOrders = orders.filter((order) => order.status === "new").length;

  return (
    <AppShell
      navLabel="Painel"
      identity={<StoreSwitcher />}
      items={navItems.map((item) =>
        item.href === routes.dashboardOrders
          ? { ...item, count: { value: newOrders, label: "novos" } }
          : item,
      )}
      navFooter={
        <NavFooterLink href={routes.storefront(store.slug)} icon={ExternalLink} external>
          Ver a vitrine
        </NavFooterLink>
      }
    >
      {children}
    </AppShell>
  );
}
