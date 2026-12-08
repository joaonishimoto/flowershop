import { cashMethodLabel, cashMethods, type CashEntry, type CashMethod } from "@/data/schemas/cash";
import type { Order } from "@/data/schemas/order";
import { toIsoDay } from "@/lib/delivery-days";

import { placedOn, shiftDay } from "./metrics";

/** When an order was paid: the moment the shop marked it, or when it was placed. */
export function paidAt(order: Order, paidTimes: Record<string, string>): string | null {
  if (order.paid === false) return null;
  return paidTimes[order.id] ?? order.createdAt ?? null;
}

/**
 * Paid orders that enter the open register: those paid on the day it was
 * opened or after. They come in on their own and cannot be deleted here.
 */
export function orderEntries(
  orders: readonly Order[],
  paidTimes: Record<string, string>,
  storeId: string,
  openedAt: string,
): CashEntry[] {
  const openedDay = toIsoDay(new Date(openedAt));
  return orders.flatMap((order) => {
    const when = paidAt(order, paidTimes);
    if (!when || toIsoDay(new Date(when)) < openedDay) return [];
    return [
      {
        id: `order-${order.id}`,
        storeId,
        kind: "in" as const,
        description: `Pedido Nº ${order.number}`,
        amount: order.total,
        method: order.paymentMethod ?? "pix",
        createdAt: when,
      },
    ];
  });
}

export const isOrderEntry = (entry: CashEntry) => entry.id.startsWith("order-");

export type CashTotals = {
  in: number;
  out: number;
  /** What came in minus what went out, by payment method. */
  net: Record<CashMethod, number>;
  inCash: number;
  outCash: number;
};

export function cashTotals(entries: readonly CashEntry[]): CashTotals {
  const totals: CashTotals = {
    in: 0,
    out: 0,
    net: { pix: 0, card: 0, cash: 0 },
    inCash: 0,
    outCash: 0,
  };
  for (const entry of entries) {
    const sign = entry.kind === "in" ? 1 : -1;
    if (entry.kind === "in") totals.in += entry.amount;
    else totals.out += entry.amount;
    totals.net[entry.method] += sign * entry.amount;
    if (entry.method === "cash") {
      if (entry.kind === "in") totals.inCash += entry.amount;
      else totals.outCash += entry.amount;
    }
  }
  return totals;
}

/** Orders still waiting to be paid, the oldest delivery first. */
export function unpaidOrders(orders: readonly Order[]): Order[] {
  return orders
    .filter((order) => order.paid === false)
    .sort((a, b) => a.deliveryDate.localeCompare(b.deliveryDate) || a.number - b.number);
}

const csvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;
const csvMoney = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
const csvDate = (iso: string) => {
  const date = new Date(iso);
  const day = toIsoDay(date).split("-").reverse().join("/");
  const time = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  return `${day} ${time}`;
};

/** The register's lines as a sheet that spreadsheet programs in Portuguese open as is. */
export function entriesCsv(entries: readonly CashEntry[]): string {
  const header = ["Quando", "Tipo", "Descrição", "Forma", "Valor"];
  const lines = [...entries]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((entry) =>
      [
        csvDate(entry.createdAt),
        entry.kind === "in" ? "Entrada" : "Saída",
        entry.description,
        cashMethodLabel[entry.method],
        `${entry.kind === "out" ? "-" : ""}${csvMoney(entry.amount)}`,
      ]
        .map(csvCell)
        .join(";"),
    );
  return [header.map(csvCell).join(";"), ...lines].join("\r\n");
}

export type FinanceDay = { day: string; received: number; spent: number };
export type Ranked = { label: string; total: number; count: number };

export type FinanceFigures = {
  received: number;
  spent: number;
  /** Received minus spent. */
  result: number;
  orders: number;
  /** Average paid order, in cents. Zero with no orders. */
  ticket: number;
};

export type FinancePeriod = {
  days: FinanceDay[];
  current: FinanceFigures;
  previous: FinanceFigures;
  byMethod: Record<CashMethod, number>;
  topProducts: Ranked[];
  expenses: Ranked[];
};

function figures(
  orders: readonly Order[],
  entries: readonly CashEntry[],
  from: string,
  to: string,
): FinanceFigures {
  const inRange = (day: string) => day >= from && day <= to;
  const paid = orders.filter((order) => order.paid !== false && inRange(placedOn(order)));
  const own = entries.filter((entry) => inRange(toIsoDay(new Date(entry.createdAt))));
  const fromOrders = paid.reduce((sum, order) => sum + order.total, 0);
  const counter = own.filter((e) => e.kind === "in").reduce((sum, e) => sum + e.amount, 0);
  const spent = own.filter((e) => e.kind === "out").reduce((sum, e) => sum + e.amount, 0);
  const received = fromOrders + counter;
  return {
    received,
    spent,
    result: received - spent,
    orders: paid.length,
    ticket: paid.length === 0 ? 0 : Math.round(fromOrders / paid.length),
  };
}

function rank(rows: Map<string, Ranked>, limit: number): Ranked[] {
  return [...rows.values()]
    .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label))
    .slice(0, limit);
}

/**
 * What the shop received and spent in the last `length` days, ending today,
 * next to the same number of days just before. Orders count on the day they
 * were placed; the register's own lines on the day they were written.
 */
export function financePeriod(
  orders: readonly Order[],
  entries: readonly CashEntry[],
  today: string,
  length: number,
): FinancePeriod {
  const from = shiftDay(today, -(length - 1));
  const days: FinanceDay[] = Array.from({ length }, (_, index) => {
    const day = shiftDay(from, index);
    const figure = figures(orders, entries, day, day);
    return { day, received: figure.received, spent: figure.spent };
  });

  const byMethod: Record<CashMethod, number> = { pix: 0, card: 0, cash: 0 };
  const products = new Map<string, Ranked>();
  const expenses = new Map<string, Ranked>();
  for (const order of orders) {
    const day = placedOn(order);
    if (order.paid === false || day < from || day > today) continue;
    byMethod[order.paymentMethod ?? "pix"] += order.total;
    for (const item of order.items) {
      const row = products.get(item.name) ?? { label: item.name, total: 0, count: 0 };
      row.total += item.unitPrice * item.quantity;
      row.count += item.quantity;
      products.set(item.name, row);
    }
  }
  for (const entry of entries) {
    const day = toIsoDay(new Date(entry.createdAt));
    if (day < from || day > today) continue;
    if (entry.kind === "in") {
      byMethod[entry.method] += entry.amount;
      continue;
    }
    const row = expenses.get(entry.description) ?? { label: entry.description, total: 0, count: 0 };
    row.total += entry.amount;
    row.count += 1;
    expenses.set(entry.description, row);
  }

  return {
    days,
    current: figures(orders, entries, from, today),
    previous: figures(orders, entries, shiftDay(from, -length), shiftDay(from, -1)),
    byMethod,
    topProducts: rank(products, 5),
    expenses: rank(expenses, 5),
  };
}

/** Methods in the fixed chart order, so a colour always means the same method. */
export const methodSlices = (byMethod: Record<CashMethod, number>) =>
  cashMethods.map((method) => ({
    key: method,
    label: cashMethodLabel[method],
    value: byMethod[method],
  }));
