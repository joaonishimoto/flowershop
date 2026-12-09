"use client";

import { ClipboardList, Flower2, Search, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { orderStatusLabel } from "@/data/schemas/order";
import { CommandPalette, type CommandGroup } from "@/design-system/components/command-palette";
import { ItemPhoto } from "@/design-system/components/item-photo";
import { Kbd } from "@/design-system/components/kbd";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";

import { searchAll } from "./search-index";
import { useDashboard } from "./dashboard-provider";
import { navItems } from "./dashboard-nav";

const openEvent = "flowershop:open-search";

/** Opens the search from any button. */
/** Opens the search from anywhere: the top bar, a shortcut. */
export const openSearch = () => window.dispatchEvent(new Event(openEvent));

/** The search box of the panel, opened with ⌘K (Ctrl K) or the button in the menu. */
export function CommandSearch() {
  const { orders, customers, products } = useDashboard();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(openEvent, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(openEvent, onOpen);
    };
  }, []);

  const hits = searchAll(query, { pages: navItems, orders, customers, products });
  const go = (href: string) => () => router.push(href);

  const groups: CommandGroup[] = [
    {
      label: "Páginas",
      items: hits.pages.map((page) => {
        const Icon = navItems.find((item) => item.href === page.href)?.icon ?? Search;
        return {
          id: `page-${page.href}`,
          leading: <Icon />,
          title: page.label,
          onSelect: go(page.href),
        };
      }),
    },
    {
      label: "Pedidos",
      items: hits.orders.map((order) => ({
        id: `order-${order.id}`,
        leading: <ClipboardList />,
        title: `Nº ${order.number} · ${order.buyerName}`,
        detail: orderStatusLabel[order.status],
        onSelect: go(`${routes.dashboardOrders}?pedido=${order.id}`),
      })),
    },
    {
      label: "Clientes",
      items: hits.customers.map((customer) => ({
        id: `customer-${customer.id}`,
        leading: <User />,
        title: customer.name,
        detail: customer.phone,
        onSelect: go(`${routes.dashboardCustomers}?cliente=${customer.id}`),
      })),
    },
    {
      label: "Produtos",
      items: hits.products.map((product) => ({
        id: `product-${product.id}`,
        leading: product.image ? <ItemPhoto image={product.image} size="sm" /> : <Flower2 />,
        title: product.name,
        detail: formatPrice(product.price),
        onSelect: go(`${routes.dashboardProducts}?produto=${product.id}`),
      })),
    },
  ];

  return (
    <CommandPalette
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
      query={query}
      onQueryChange={setQuery}
      placeholder="Buscar pedido, cliente ou produto"
      groups={groups}
      empty="Nada encontrado. Tente o número do pedido ou parte do nome."
      hint="Digite o número do pedido, o nome de um cliente ou de um produto."
    />
  );
}

/** The button that opens the search: a field in the top bar, an icon on the phone. */
export function SearchButton({ compact }: { compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label="Buscar (⌘K)"
      className={cn(
        "flex items-center gap-2 rounded-md text-body-sm text-text-muted focus-ring transition-colors duration-fast hover:bg-surface-sunken hover:text-text",
        compact
          ? "size-(--c-control-height-md) justify-center"
          : "h-(--c-control-height-md) w-(--c-topbar-search-width) max-w-full border border-border bg-surface-sunken px-3",
      )}
    >
      <Search className="size-4 shrink-0" aria-hidden />
      {compact ? null : (
        <>
          <span className="flex-1 truncate text-left">Buscar pedido, cliente ou produto</span>
          <Kbd>⌘K</Kbd>
        </>
      )}
    </button>
  );
}
