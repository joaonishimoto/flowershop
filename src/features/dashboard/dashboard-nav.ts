import {
  ChartColumn,
  ChartLine,
  ClipboardList,
  Flower2,
  House,
  Settings,
  Truck,
  Users,
  Wallet,
} from "lucide-react";

import type { PageHeaderTone } from "@/design-system/components/page-header";
import type { NavItem } from "@/features/shell/app-shell";
import { routes } from "@/lib/routes";

type DashboardNavItem = NavItem & { tone: PageHeaderTone };

/**
 * The panel's pages. The menu and the page header both read from here, so a
 * page shows the same icon, group and color in both places. The day's work is
 * pink, like the new-order badge; money and the shop's setup are green.
 */
export const navItems: DashboardNavItem[] = [
  { href: routes.dashboard, label: "Início", icon: House, exact: true, tone: "brand" },
  {
    href: routes.dashboardOrders,
    label: "Pedidos",
    icon: ClipboardList,
    section: "Dia a dia",
    tone: "accent",
  },
  {
    href: routes.dashboardDeliveries,
    label: "Entregas",
    icon: Truck,
    section: "Dia a dia",
    tone: "accent",
  },
  { href: routes.dashboardCash, label: "Caixa", icon: Wallet, section: "Finanças", tone: "brand" },
  {
    href: routes.dashboardFinance,
    label: "Financeiro",
    icon: ChartColumn,
    section: "Finanças",
    tone: "brand",
  },
  {
    href: routes.dashboardAnalysis,
    label: "Análise",
    icon: ChartLine,
    section: "Finanças",
    tone: "brand",
  },
  {
    href: routes.dashboardProducts,
    label: "Produtos",
    icon: Flower2,
    section: "Loja",
    tone: "brand",
  },
  {
    href: routes.dashboardCustomers,
    label: "Clientes",
    icon: Users,
    section: "Loja",
    tone: "brand",
  },
  {
    href: routes.dashboardSettings,
    label: "Configurações",
    icon: Settings,
    section: "Loja",
    tone: "brand",
  },
];

/** The menu entry of the page at this path. */
export function navItemOf(pathname: string): DashboardNavItem | undefined {
  return navItems.find((item) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}
