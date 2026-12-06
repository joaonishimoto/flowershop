"use client";

import { Users } from "lucide-react";
import { useState } from "react";

import type { Customer } from "@/data/schemas/customer";
import { Avatar } from "@/design-system/components/avatar";
import { Dialog, SheetContent } from "@/design-system/components/dialog";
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
import { nextYearly } from "@/lib/commemorative-dates";
import { formatDayMonth, formatPrice } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { customerStats, placedOn } from "./metrics";
import { Screen, Section } from "./screen";
import { StatusBadge } from "./status-badge";

function Profile({ customer }: { customer: Customer }) {
  const { orders, today } = useDashboard();
  const stats = customerStats(orders, customer);

  return (
    <SheetContent
      title={customer.name}
      description={`${customer.phone} · ${customer.neighborhood}`}
    >
      <div className="flex flex-col gap-6">
        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-border p-3">
            <dt className="text-caption text-text-muted">Pedidos</dt>
            <dd className="text-heading font-semibold tabular-nums">{stats.orders.length}</dd>
          </div>
          <div className="rounded-lg border border-border p-3">
            <dt className="text-caption text-text-muted">Total gasto</dt>
            <dd className="text-heading font-semibold tabular-nums">{formatPrice(stats.total)}</dd>
          </div>
        </dl>

        <Section title="Datas importantes">
          {customer.importantDates.length === 0 ? (
            <p className="text-body-sm text-text-muted">Nenhuma data anotada.</p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {customer.importantDates.map((item) => (
                <li key={item.label} className="flex justify-between gap-3 px-3 py-2 text-body-sm">
                  <span>{item.label}</span>
                  <span className="text-text-muted tabular-nums">
                    {formatDayMonth(nextYearly(today, item.month, item.day))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Histórico">
          {stats.orders.length === 0 ? (
            <p className="text-body-sm text-text-muted">Ainda não comprou nesta loja.</p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {stats.orders.map((order) => (
                <li key={order.id} className="flex flex-col gap-1 px-3 py-2 text-body-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">{order.items[0].name}</span>
                    <span className="tabular-nums">{formatPrice(order.total)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-text-muted">
                    <span>
                      Nº {order.number} · {formatDayMonth(placedOn(order))} · para{" "}
                      {order.recipientName}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </SheetContent>
  );
}

export function CustomersScreen() {
  const { customers, orders } = useDashboard();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = customers
    .filter((customer) =>
      `${customer.name} ${customer.phone}`.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .map((customer) => ({ customer, stats: customerStats(orders, customer) }))
    .sort((a, b) => b.stats.total - a.stats.total);
  const open = customers.find((customer) => customer.id === openId) ?? null;

  return (
    <Screen
      title="Clientes"
      actions={
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nome ou telefone"
          aria-label="Buscar clientes"
          className="w-full sm:w-64"
        />
      }
    >
      {rows.length === 0 ? (
        <EmptyState
          icon={Users}
          title={query ? "Nenhum cliente encontrado" : "Nenhum cliente ainda"}
          description={
            query
              ? "Confira o nome ou o telefone e tente de novo."
              : "Quem comprar na vitrine entra nesta lista sozinho."
          }
        />
      ) : (
        <Table>
          <TableHead>
            <tr>
              <TableHeader>Cliente</TableHeader>
              <TableHeader>Telefone</TableHeader>
              <TableHeader>Bairro</TableHeader>
              <TableHeader className="text-right">Pedidos</TableHeader>
              <TableHeader className="text-right">Total gasto</TableHeader>
              <TableHeader>Última compra</TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {rows.map(({ customer, stats }) => (
              <TableRow key={customer.id}>
                <TableCell className="whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setOpenId(customer.id)}
                    className="flex items-center gap-2 rounded-sm font-semibold underline-offset-4 focus-ring hover:underline"
                    aria-label={`Abrir o perfil de ${customer.name}`}
                  >
                    <Avatar name={customer.name} size="sm" />
                    {customer.name}
                  </button>
                </TableCell>
                <TableCell className="whitespace-nowrap text-text-muted tabular-nums">
                  {customer.phone}
                </TableCell>
                <TableCell className="whitespace-nowrap text-text-muted">
                  {customer.neighborhood}
                </TableCell>
                <TableCell className="text-right tabular-nums">{stats.orders.length}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPrice(stats.total)}
                </TableCell>
                <TableCell className="whitespace-nowrap text-text-muted tabular-nums">
                  {stats.lastOrderDay ? formatDayMonth(stats.lastOrderDay) : "Nunca"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <Dialog open={open !== null} onOpenChange={(next) => (next ? undefined : setOpenId(null))}>
        {open ? <Profile customer={open} /> : null}
      </Dialog>
    </Screen>
  );
}
