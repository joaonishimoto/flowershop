"use client";

import {
  ChevronsUpDown,
  ClipboardList,
  ExternalLink,
  Flower2,
  LayoutDashboard,
  Menu,
  Scissors,
  Settings,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Avatar } from "@/design-system/components/avatar";
import { Button } from "@/design-system/components/button";
import { Dialog, DialogTrigger, SheetContent } from "@/design-system/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import { ModeToggle } from "@/design-system/components/mode-toggle";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";

type NavItem = { href: string; label: string; icon: LucideIcon };

const navItems: NavItem[] = [
  { href: routes.dashboard, label: "Visão geral", icon: LayoutDashboard },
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

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { orders, store } = useDashboard();
  const newOrders = orders.filter((order) => order.status === "new").length;

  return (
    <nav aria-label="Painel" className="flex flex-1 flex-col gap-0.5">
      {navItems.map((item) => {
        const active =
          item.href === routes.dashboard ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-body-sm focus-ring transition-colors duration-fast",
              active
                ? "bg-brand-subtle font-semibold text-brand-text"
                : "text-text-muted hover:bg-surface-sunken hover:text-text",
            )}
          >
            <item.icon className="size-4 shrink-0" aria-hidden />
            {item.label}
            {item.href === routes.dashboardOrders && newOrders > 0 ? (
              <span className="ml-auto rounded-full bg-accent px-1.5 text-caption font-semibold text-on-accent tabular-nums">
                {newOrders}
                <span className="sr-only"> novos</span>
              </span>
            ) : null}
          </Link>
        );
      })}
      <a
        href={routes.storefront(store.slug)}
        target="_blank"
        rel="noreferrer"
        className="mt-auto flex items-center gap-2.5 rounded-md px-2.5 py-2 text-body-sm text-text-muted focus-ring transition-colors duration-fast hover:bg-surface-sunken hover:text-text"
      >
        <ExternalLink className="size-4 shrink-0" aria-hidden />
        Ver a vitrine
      </a>
    </nav>
  );
}

/** Frame of the dashboard: side navigation on wide screens, a drawer on phones. */
export function DashboardShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-dvh">
      <a
        href="#conteudo"
        className="sr-only focus-ring focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-toast focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
      >
        Pular para o conteúdo
      </a>
      <aside className="sticky top-0 hidden h-dvh w-(--c-sidebar-width) shrink-0 flex-col gap-3 border-r border-border bg-surface p-3 lg:flex">
        <StoreSwitcher />
        <Nav />
        <ModeToggle />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-sticky flex items-center gap-1 border-b border-border bg-surface px-2 py-1.5 lg:hidden">
          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="w-(--c-control-height-md) px-0"
                aria-label="Abrir o menu"
              >
                <Menu aria-hidden />
              </Button>
            </DialogTrigger>
            <SheetContent title="Menu">
              <Nav onNavigate={() => setMenuOpen(false)} />
            </SheetContent>
          </Dialog>
          <div className="min-w-0 flex-1">
            <StoreSwitcher />
          </div>
          <ModeToggle compact />
        </header>
        <main id="conteudo" className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
