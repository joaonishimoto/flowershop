"use client";

import { Inbox, Keyboard, Plus, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { orderStatuses, type Order } from "@/data/schemas/order";
import { Button } from "@/design-system/components/button";
import { Chip } from "@/design-system/components/chip";
import { EmptyState } from "@/design-system/components/empty-state";
import { Input } from "@/design-system/components/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/components/tabs";
import { formatPrice } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import { useShortcuts } from "@/lib/use-shortcuts";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { NewOrderForm, type OrderStart } from "./new-order-form";
import { OrderDetail } from "./order-detail";
import {
  byWorkOrder,
  inQueue,
  isQueue,
  matchesFilter,
  orderFilterLabel,
  orderFilters,
  parseFilters,
  queueLabel,
  toggleFilter,
} from "./order-queue";
import { OrdersBoard } from "./orders-board";
import { OrdersList } from "./orders-list";
import { OrdersStages } from "./orders-stages";
import { Bench } from "./production-screen";
import { Screen } from "./screen";
import { ShortcutsDialog } from "./shortcuts-dialog";

const matches = (order: Order, query: string) =>
  [String(order.number), order.buyerName, order.recipientName, order.neighborhood]
    .join(" ")
    .toLowerCase()
    .includes(query.trim().toLowerCase());

/** Ways of looking at the same orders. The bench is the florist's: what to assemble, in order. */
const ordersViews = ["kanban", "bancada", "lista", "cancelados"] as const;
type OrdersView = (typeof ordersViews)[number];
const isOrdersView = (value: string | null): value is OrdersView =>
  ordersViews.includes(value as OrdersView);

export function OrdersScreen() {
  const { orders, cancelledOrders, today, store } = useDashboard();
  const savedPrefs = useDashboardStore((state) => state.ordersPrefs[store.id]);
  const savePrefs = useDashboardStore((state) => state.saveOrdersPrefs);
  const now = useNow();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const [start, setStart] = useState<OrderStart | null>(null);
  // Filters live in the address, so the home screen can link to a list already narrowed.
  const filters = parseFilters(params.get("filtro"));
  const fila = params.get("fila");
  const queue = isQueue(fila) ? fila : null;
  const openId = params.get("pedido");
  // The view also lives in the address, so a link can open straight on the bench.
  const ver = params.get("ver");
  const view = isOrdersView(ver) ? ver : "kanban";

  // Coming back to Pedidos with a clean address brings back the shop's last filters and view.
  const bare = params.size === 0;
  useEffect(() => {
    if (bare && savedPrefs) router.replace(`${pathname}?${savedPrefs}`, { scroll: false });
  }, [bare, savedPrefs, pathname, router]);

  const setParam = (name: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null || value === "") next.delete(name);
    else next.set(name, value);
    const search = next.toString();
    if (name === "filtro" || name === "ver") {
      const kept = new URLSearchParams();
      for (const key of ["filtro", "ver"]) {
        const value = next.get(key);
        if (value) kept.set(key, value);
      }
      savePrefs(store.id, kept.toString());
    }
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  };
  const show = (order: Order) => setParam("pedido", order.id);

  const found = now
    ? orders
        .filter((order) => matches(order, query))
        .filter((order) => !queue || inQueue(order, queue, now, today))
        .filter((order) => filters.every((filter) => matchesFilter(order, filter, now)))
        .sort(byWorkOrder)
    : [];
  // The steps are about the work at hand, so past deliveries stay in the list only.
  const atWork = found.filter(
    (order) => order.status !== "delivered" || order.deliveryDate >= today,
  );
  const called = cancelledOrders.filter((order) => matches(order, query));
  const open = [...orders, ...cancelledOrders].find((order) => order.id === openId) ?? null;
  // Work already started and due: what the bench is waiting on.
  const onBench = orders.filter(
    (order) => order.status === "in_production" && order.deliveryDate <= today,
  ).length;

  // J and K walk the orders in the order they are on screen: column by column on the board.
  const walk =
    view === "lista"
      ? found
      : view === "cancelados"
        ? called
        : [...atWork].sort(
            (a, b) => orderStatuses.indexOf(a.status) - orderStatuses.indexOf(b.status),
          );
  const at = open ? walk.findIndex((order) => order.id === open.id) : -1;
  const step = (by: 1 | -1) => {
    const next = at === -1 ? walk[by === 1 ? 0 : walk.length - 1] : walk[at + by];
    if (next) show(next);
  };
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  useShortcuts({
    n: () => setStart({}),
    "/": () => document.getElementById("orders-search")?.focus(),
    j: () => step(1),
    k: () => step(-1),
    "?": () => setShortcutsOpen(true),
  });

  if (!now) return <Screen title="Pedidos">{null}</Screen>;

  const narrowed = query !== "" || queue !== null || filters.length > 0;

  const nothingFound = (
    <EmptyState
      icon={Inbox}
      title={narrowed ? "Nenhum pedido com esses filtros" : "Nenhum pedido ainda"}
      description={
        narrowed
          ? "Tire um filtro ou confira o que foi digitado na busca."
          : "Os pedidos da vitrine aparecem aqui na hora. Os de balcão, telefone e WhatsApp entram por Novo pedido."
      }
      action={
        narrowed ? (
          <Button
            variant="secondary"
            onClick={() => {
              setQuery("");
              savePrefs(store.id, "");
              router.replace(pathname, { scroll: false });
            }}
          >
            Limpar filtros
          </Button>
        ) : (
          <Button onClick={() => setStart({})}>
            <Plus aria-hidden />
            Novo pedido
          </Button>
        )
      }
    />
  );

  return (
    <div className="flex min-w-0">
      <div className="min-w-0 flex-1">
        <Screen
          title="Pedidos"
          wide
          actions={
            <div className="flex w-full gap-2 sm:w-auto">
              <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
                  aria-hidden
                />
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  id="orders-search"
                  placeholder="Buscar pedido"
                  aria-label="Buscar pedidos por número, nome ou região"
                  className="pl-9"
                />
              </div>
              <Button
                variant="ghost"
                className="hidden w-(--c-control-height-md) shrink-0 px-0 lg:flex"
                aria-label="Atalhos de teclado (?)"
                title="Atalhos de teclado (?)"
                onClick={() => setShortcutsOpen(true)}
              >
                <Keyboard aria-hidden />
              </Button>
              <Button className="shrink-0" onClick={() => setStart({})}>
                <Plus aria-hidden />
                Novo pedido
              </Button>
            </div>
          }
        >
          <div
            role="group"
            aria-label="Filtros"
            // The bench shows the whole day in deadline order, so filters do not apply there.
            hidden={view === "bancada"}
            className="-mx-4 scrollbar-none flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {queue ? (
              <Chip pressed onClick={() => setParam("fila", null)}>
                {queueLabel[queue]}
                <X className="size-3.5" aria-hidden />
                <span className="sr-only">(tirar o filtro)</span>
              </Chip>
            ) : null}
            {orderFilters.map((filter) => (
              <Chip
                key={filter}
                pressed={filters.includes(filter)}
                onClick={() => setParam("filtro", toggleFilter(filters, filter).join(","))}
              >
                {orderFilterLabel[filter]}
              </Chip>
            ))}
          </div>
          <Tabs
            value={view === "cancelados" && cancelledOrders.length === 0 ? "kanban" : view}
            onValueChange={(value) => setParam("ver", value === "kanban" ? null : value)}
          >
            <TabsList aria-label="Modo de ver">
              <TabsTrigger value="kanban">Kanban</TabsTrigger>
              <TabsTrigger value="bancada">Bancada{onBench > 0 ? ` · ${onBench}` : ""}</TabsTrigger>
              <TabsTrigger value="lista">Lista</TabsTrigger>
              {cancelledOrders.length > 0 ? (
                <TabsTrigger value="cancelados">Cancelados · {cancelledOrders.length}</TabsTrigger>
              ) : null}
            </TabsList>
            <TabsContent value="bancada">
              <Bench />
            </TabsContent>
            <TabsContent value="kanban">
              {atWork.length === 0 ? (
                nothingFound
              ) : (
                <>
                  <div className="lg:hidden">
                    <OrdersStages orders={atWork} now={now} onOpen={show} />
                  </div>
                  <div className="hidden lg:block">
                    <OrdersBoard orders={atWork} now={now} onOpen={show} />
                  </div>
                </>
              )}
            </TabsContent>
            <TabsContent value="lista">
              {found.length === 0 ? (
                nothingFound
              ) : (
                <OrdersList orders={found} now={now} onOpen={show} />
              )}
            </TabsContent>
            <TabsContent value="cancelados">
              {called.length === 0 ? (
                nothingFound
              ) : (
                <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
                  {called.map((order) => (
                    <li key={order.id}>
                      <button
                        type="button"
                        onClick={() => show(order)}
                        className="flex w-full flex-wrap items-baseline gap-x-3 gap-y-0.5 px-4 py-3 text-left text-body-sm focus-ring transition-colors duration-fast hover:bg-surface-sunken"
                      >
                        <span className="font-semibold">Nº {order.number}</span>
                        <span className="min-w-0 flex-1 truncate">{order.buyerName}</span>
                        <span className="tabular-nums">{formatPrice(order.total)}</span>
                        <span className="w-full text-text-muted">{order.cancelled?.reason}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>
          </Tabs>
          <NewOrderForm
            start={start}
            onDone={(order) => {
              setStart(null);
              if (order) setParam("pedido", order.id);
            }}
          />
        </Screen>
      </div>
      <OrderDetail
        order={open}
        onClose={() => setParam("pedido", null)}
        onPrevious={at > 0 ? () => step(-1) : undefined}
        onNext={at !== -1 && at < walk.length - 1 ? () => step(1) : undefined}
      />
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </div>
  );
}
