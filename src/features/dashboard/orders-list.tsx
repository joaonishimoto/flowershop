"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

import {
  orderStatuses,
  orderStatusLabel,
  type Order,
  type OrderStatus,
} from "@/data/schemas/order";
import { Badge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import { Checkbox } from "@/design-system/components/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/design-system/components/table";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { formatCount, formatPrice } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { Deadline } from "./deadline";
import { itemsSummary, OrderMenu } from "./order-card";
import { StatusBadge } from "./status-badge";

type ListProps = { orders: Order[]; now: Date; onOpen: (order: Order) => void };

const PAGE_SIZE = 50;

/** Every order in a table, with a way to move several to another step at once. */
export function OrdersList({ orders, now, onOpen }: ListProps) {
  const { setOrderStatus } = useDashboard();
  const [picked, setPicked] = useState<string[]>([]);
  // A year of orders is too long to draw at once: the list grows a page at a time.
  const [shown, setShown] = useState(PAGE_SIZE);
  const visible = orders.slice(0, shown);
  const hidden = orders.length - visible.length;
  // Orders that left the list (a filter, a search) are no longer picked.
  const chosen = orders.filter((order) => picked.includes(order.id));
  const all = chosen.length === Math.min(orders.length, shown) && orders.length > 0;

  const moveAll = (status: OrderStatus) => {
    const before = chosen.map((order) => [order.id, order.status] as const);
    for (const order of chosen) setOrderStatus(order.id, status);
    setPicked([]);
    toast(
      `${formatCount(before.length, "pedido passou", "pedidos passaram")} para ${orderStatusLabel[status]}`,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          for (const [id, previous] of before) setOrderStatus(id, previous);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {chosen.length > 0 ? (
        <div
          role="region"
          aria-label="Pedidos selecionados"
          className="sticky top-(--c-sticky-top) z-sticky flex flex-wrap items-center gap-2 rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-body-sm shadow-md"
        >
          <strong className="mr-auto">
            {formatCount(chosen.length, "selecionado", "selecionados")}
          </strong>
          <Button variant="ghost" size="sm" onClick={() => setPicked([])}>
            Limpar
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm">
                Mudar etapa
                <ChevronDown aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {orderStatuses.map((status) => (
                <DropdownMenuItem key={status} onSelect={() => moveAll(status)}>
                  {orderStatusLabel[status]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : null}
      <Table>
        <TableHead>
          <tr>
            <TableHeader className="w-10">
              <Checkbox
                label={<span className="sr-only">Selecionar todos</span>}
                checked={all}
                onCheckedChange={(checked) =>
                  setPicked(checked === true ? visible.map((order) => order.id) : [])
                }
              />
            </TableHeader>
            <TableHeader>Nº</TableHeader>
            <TableHeader>Prazo</TableHeader>
            <TableHeader>Itens</TableHeader>
            <TableHeader>Para</TableHeader>
            <TableHeader>Etapa</TableHeader>
            <TableHeader className="text-right">Total</TableHeader>
            <TableHeader>
              <span className="sr-only">Ações</span>
            </TableHeader>
          </tr>
        </TableHead>
        <TableBody>
          {visible.map((order) => (
            <TableRow key={order.id}>
              <TableCell>
                <Checkbox
                  label={<span className="sr-only">Selecionar o pedido {order.number}</span>}
                  checked={picked.includes(order.id)}
                  onCheckedChange={(checked) =>
                    setPicked((current) =>
                      checked === true
                        ? [...current, order.id]
                        : current.filter((id) => id !== order.id),
                    )
                  }
                />
              </TableCell>
              <TableCell>
                <button
                  type="button"
                  onClick={() => onOpen(order)}
                  className="rounded-sm font-mono font-semibold underline-offset-4 focus-ring hover:underline"
                  aria-label={`Abrir o pedido ${order.number}`}
                >
                  {order.number}
                </button>
              </TableCell>
              <TableCell>
                <Deadline order={order} now={now} />
              </TableCell>
              <TableCell className="whitespace-nowrap">{itemsSummary(order)}</TableCell>
              <TableCell className="whitespace-nowrap">
                {order.recipientName}
                <span className="text-text-muted">
                  {" "}
                  · {order.fulfillment === "pickup" ? "retira na loja" : order.neighborhood}
                </span>
              </TableCell>
              <TableCell>
                <span className="flex items-center gap-1.5">
                  <StatusBadge status={order.status} />
                  {order.paid === false ? <Badge tone="warning">A pagar</Badge> : null}
                </span>
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatPrice(order.total)}</TableCell>
              <TableCell>
                <OrderMenu order={order} onOpen={onOpen} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {hidden > 0 ? (
        <Button
          variant="secondary"
          className="self-center"
          onClick={() => setShown((count) => count + PAGE_SIZE)}
        >
          Mostrar mais {Math.min(hidden, PAGE_SIZE)} de {hidden}
        </Button>
      ) : null}
    </div>
  );
}
