"use client";

import { Inbox, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import type { Order } from "@/data/schemas/order";
import { Chip } from "@/design-system/components/chip";
import { EmptyState } from "@/design-system/components/empty-state";
import { Input } from "@/design-system/components/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/design-system/components/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/components/tabs";
import { formatDayMonth, formatPrice } from "@/lib/format";
import { useNow } from "@/lib/use-now";

import { useDashboard } from "./dashboard-provider";
import { OrderDetail } from "./order-detail";
import { inQueue, isQueue, queueLabel, queues } from "./order-queue";
import { OrdersBoard } from "./orders-board";
import { Screen } from "./screen";
import { StatusBadge } from "./status-badge";

const matches = (order: Order, query: string) =>
  [String(order.number), order.buyerName, order.recipientName, order.neighborhood]
    .join(" ")
    .toLowerCase()
    .includes(query.trim().toLowerCase());

export function OrdersScreen() {
  const { orders, today } = useDashboard();
  const now = useNow();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  // The home screen links here with a pile already chosen, or an order to open.
  const fila = params.get("fila");
  const queue = isQueue(fila) ? fila : null;
  const openId = params.get("pedido");

  const setParam = (name: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(name);
    else next.set(name, value);
    const search = next.toString();
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  };
  const setOpenId = (id: string | null) => setParam("pedido", id);

  const found = orders
    .filter((order) => matches(order, query))
    .filter((order) => !queue || !now || inQueue(order, queue, now, today));
  // The board is about the work at hand, so past deliveries stay in the list only.
  const onBoard = found.filter(
    (order) => order.status !== "delivered" || order.deliveryDate >= today,
  );
  const open = orders.find((order) => order.id === openId) ?? null;
  const show = (order: Order) => setOpenId(order.id);

  const nothingFound = (
    <EmptyState
      icon={Inbox}
      title={query ? "Nenhum pedido encontrado" : queue ? "Nada nesta fila" : "Nenhum pedido ainda"}
      description={
        query
          ? "Confira o número ou o nome e tente de novo."
          : queue
            ? "Nenhum pedido pede essa ação agora."
            : "Os pedidos feitos na vitrine aparecem aqui na hora."
      }
    />
  );

  return (
    <Screen
      title="Pedidos"
      wide
      actions={
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
            aria-hidden
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Número, nome ou bairro"
            aria-label="Buscar pedidos"
            className="pl-9"
          />
        </div>
      }
    >
      <div
        role="group"
        aria-label="O que pede ação"
        className="-mx-4 scrollbar-none flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {queues.map((item) => (
          <Chip
            key={item}
            pressed={queue === item}
            onClick={() => setParam("fila", queue === item ? null : item)}
          >
            {queueLabel[item]}
          </Chip>
        ))}
      </div>
      <Tabs defaultValue="board">
        <TabsList>
          <TabsTrigger value="board">Quadro</TabsTrigger>
          <TabsTrigger value="list">Lista</TabsTrigger>
        </TabsList>
        <TabsContent value="board">
          {onBoard.length === 0 ? (
            nothingFound
          ) : (
            <OrdersBoard orders={onBoard} today={today} onOpen={show} />
          )}
        </TabsContent>
        <TabsContent value="list">
          {found.length === 0 ? (
            nothingFound
          ) : (
            <Table>
              <TableHead>
                <tr>
                  <TableHeader>Nº</TableHeader>
                  <TableHeader>Itens</TableHeader>
                  <TableHeader>Para</TableHeader>
                  <TableHeader>Entrega</TableHeader>
                  <TableHeader>Etapa</TableHeader>
                  <TableHeader className="text-right">Total</TableHeader>
                </tr>
              </TableHead>
              <TableBody>
                {found.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => show(order)}
                        className="rounded-sm font-mono font-semibold underline-offset-4 focus-ring hover:underline"
                        aria-label={`Abrir o pedido ${order.number}`}
                      >
                        {order.number}
                      </button>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {order.items[0].name}
                      {order.items.length > 1 ? (
                        <span className="text-text-muted"> +{order.items.length - 1}</span>
                      ) : null}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {order.recipientName}
                      <span className="text-text-muted"> · {order.neighborhood}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums">
                      {order.deliveryDate === today ? "Hoje" : formatDayMonth(order.deliveryDate)}
                      <span className="text-text-muted"> · {order.deliveryWindow}</span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatPrice(order.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>
      </Tabs>
      <OrderDetail order={open} onClose={() => setOpenId(null)} />
    </Screen>
  );
}
