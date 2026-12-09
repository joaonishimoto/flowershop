import type { Customer } from "@/data/schemas/customer";
import { orderStatuses, type Order, type OrderStatus } from "@/data/schemas/order";
import { daysBetween, nextYearly } from "@/lib/commemorative-dates";
import { toIsoDay } from "@/lib/delivery-days";

/** Calendar day an order was placed, in the browser's time zone. */
export function placedOn(order: Order): string {
  return order.createdAt ? toIsoDay(new Date(order.createdAt)) : order.deliveryDate;
}

/** Moves a calendar day (YYYY-MM-DD) by a number of days. */
export function shiftDay(day: string, by: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(0, 10);
}

export type DaySales = { day: string; total: number; count: number };

/** Sales of the last `days` days, oldest first and ending today. */
export function salesByDay(orders: readonly Order[], today: string, days: number): DaySales[] {
  return Array.from({ length: days }, (_, index) => {
    const day = shiftDay(today, index - (days - 1));
    const placed = orders.filter((order) => placedOn(order) === day);
    return {
      day,
      total: placed.reduce((sum, order) => sum + order.total, 0),
      count: placed.length,
    };
  });
}

export type Summary = {
  todayTotal: number;
  todayCount: number;
  weekTotal: number;
  weekCount: number;
  /** Average order value over the week, in cents. Zero when there were no orders. */
  averageTicket: number;
  dueToday: number;
  byStatus: Record<OrderStatus, number>;
};

export function summarize(orders: readonly Order[], today: string): Summary {
  const week = salesByDay(orders, today, 7);
  const weekTotal = week.reduce((sum, day) => sum + day.total, 0);
  const weekCount = week.reduce((sum, day) => sum + day.count, 0);
  const last = week[week.length - 1];
  const open = orders.filter((order) => order.status !== "delivered");

  return {
    todayTotal: last.total,
    todayCount: last.count,
    weekTotal,
    weekCount,
    averageTicket: weekCount === 0 ? 0 : Math.round(weekTotal / weekCount),
    dueToday: open.filter((order) => order.deliveryDate === today).length,
    byStatus: Object.fromEntries(
      orderStatuses.map((status) => [
        status,
        orders.filter((order) =>
          status === "delivered"
            ? order.status === status && order.deliveryDate === today
            : order.status === status,
        ).length,
      ]),
    ) as Record<OrderStatus, number>,
  };
}

export type CustomerStats = { orders: Order[]; total: number; lastOrderDay: string | null };

/** What a customer bought. Orders are matched by phone until there is a customer id. */
export function customerStats(orders: readonly Order[], customer: Customer): CustomerStats {
  const own = orders.filter((order) => order.buyerPhone === customer.phone);
  return {
    orders: own,
    total: own.reduce((sum, order) => sum + order.total, 0),
    lastOrderDay: own.reduce<string | null>(
      (latest, order) => (latest === null || placedOn(order) > latest ? placedOn(order) : latest),
      null,
    ),
  };
}

export type CustomerDate = { customer: Customer; label: string; date: string; daysLeft: number };

/** Customers' important dates coming up within `withinDays`, soonest first. */
export function upcomingCustomerDates(
  customers: readonly Customer[],
  today: string,
  withinDays: number,
): CustomerDate[] {
  return customers
    .flatMap((customer) =>
      customer.importantDates.map((item) => {
        const date = nextYearly(today, item.month, item.day);
        return { customer, label: item.label, date, daysLeft: daysBetween(today, date) };
      }),
    )
    .filter((item) => item.daysLeft <= withinDays)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

/** The step after a status, or null when the order is already delivered. */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  return orderStatuses[orderStatuses.indexOf(status) + 1] ?? null;
}

/** What the button that moves an order forward says, by the step the order is in. */
export const advanceLabel: Record<OrderStatus, string | null> = {
  new: "Começar a produção",
  in_production: "Marcar como pronto",
  ready: "Enviar para entrega",
  out_for_delivery: "Marcar como entregue",
  delivered: null,
};

export type SalesComparison = {
  today: DaySales;
  yesterday: DaySales;
  /** The last seven days, ending today, and the seven before them. */
  week: DaySales;
  previousWeek: DaySales;
  /** Average order value over the last seven days, in cents. */
  averageTicket: number;
  previousAverageTicket: number;
};

const sum = (days: readonly DaySales[], label: string): DaySales => ({
  day: label,
  total: days.reduce((total, day) => total + day.total, 0),
  count: days.reduce((total, day) => total + day.count, 0),
});

/** Sales against the period just before: today and yesterday, this week and the last. */
export function compareSales(orders: readonly Order[], today: string): SalesComparison {
  const days = salesByDay(orders, today, 14);
  const week = sum(days.slice(7), "week");
  const previousWeek = sum(days.slice(0, 7), "previousWeek");
  const ticket = (period: DaySales) =>
    period.count === 0 ? 0 : Math.round(period.total / period.count);
  return {
    today: days[13],
    yesterday: days[12],
    week,
    previousWeek,
    averageTicket: ticket(week),
    previousAverageTicket: ticket(previousWeek),
  };
}

/** Change from one value to the next, in whole percent. Null when there is nothing to compare with. */
export function changePercent(current: number, previous: number): number | null {
  return previous === 0 ? null : Math.round(((current - previous) / previous) * 100);
}

type Step = Pick<Order, "status" | "fulfillment">;

/** The step an order goes to next. An order collected at the shop never goes out on the road. */
export function nextStepFor(order: Step): OrderStatus | null {
  if (order.fulfillment === "pickup" && order.status === "ready") return "delivered";
  return nextStatus(order.status);
}

/** The same step in one word, for the round button of the order card. */
const advanceShortLabel: Record<OrderStatus, string | null> = {
  new: "Iniciar",
  in_production: "Pronto",
  ready: "Enviar",
  out_for_delivery: "Entregue",
  delivered: null,
};

export function advanceShortLabelFor(order: Step): string | null {
  if (order.fulfillment === "pickup" && order.status === "ready") return "Entregar";
  return advanceShortLabel[order.status];
}

/** What the button that moves an order forward says. */
export function advanceLabelFor(order: Step): string | null {
  if (order.fulfillment === "pickup" && order.status === "ready") return "Entregar ao cliente";
  return advanceLabel[order.status];
}

export type MonthSummary = {
  count: number;
  /** Paid orders, in cents. */
  total: number;
  /** Still to be paid, in cents. */
  pending: number;
  byMethod: Record<"pix" | "card" | "cash", number>;
  deliveryFees: number;
  discounts: number;
};

/** The month before a month written as YYYY-MM. */
export function previousMonth(month: string): string {
  const [year, number] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year ?? 0, (number ?? 1) - 2, 1));
  return date.toISOString().slice(0, 7);
}

/** Orders placed in a month (YYYY-MM), oldest first. */
export function ordersOfMonth(orders: readonly Order[], month: string): Order[] {
  return orders
    .filter((order) => placedOn(order).startsWith(month))
    .sort((a, b) => placedOn(a).localeCompare(placedOn(b)) || a.number - b.number);
}

/** What a month sold: how much came in, how, and what is still owed. */
export function summarizeMonth(orders: readonly Order[], month: string): MonthSummary {
  const summary: MonthSummary = {
    count: 0,
    total: 0,
    pending: 0,
    byMethod: { pix: 0, card: 0, cash: 0 },
    deliveryFees: 0,
    discounts: 0,
  };
  for (const order of ordersOfMonth(orders, month)) {
    summary.count += 1;
    summary.deliveryFees += order.deliveryFee ?? 0;
    summary.discounts += order.discount ?? 0;
    if (order.paid === false) {
      summary.pending += order.total;
    } else {
      summary.total += order.total;
      summary.byMethod[order.paymentMethod ?? "pix"] += order.total;
    }
  }
  return summary;
}

const csvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;
const csvMoney = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");

/**
 * The orders as a sheet, one per line. Semicolons and decimal commas are what
 * spreadsheet programs set to Brazilian Portuguese open without questions.
 */
export function ordersCsv(orders: readonly Order[]): string {
  const methods = { pix: "Pix", card: "Cartão", cash: "Dinheiro" } as const;
  const header = [
    "Pedido",
    "Data",
    "Cliente",
    "Itens",
    "Entrega ou retirada",
    "Região",
    "Forma de pagamento",
    "Pago",
    "Taxa de entrega",
    "Desconto",
    "Total",
  ];
  const lines = orders.map((order) =>
    [
      String(order.number),
      placedOn(order).split("-").reverse().join("/"),
      order.buyerName,
      order.items.map((item) => `${item.quantity}x ${item.name}`).join(", "),
      order.fulfillment === "pickup" ? "Retirada" : "Entrega",
      order.neighborhood,
      order.paymentMethod ? methods[order.paymentMethod] : "",
      order.paid === false ? "Não" : "Sim",
      csvMoney(order.deliveryFee ?? 0),
      csvMoney(order.discount ?? 0),
      csvMoney(order.total),
    ]
      .map(csvCell)
      .join(";"),
  );
  return [header.map(csvCell).join(";"), ...lines].join("\r\n");
}

export type TopProduct = { name: string; productId: string; count: number; total: number };

/**
 * What sold most in the last `days` days, ending today, by units, among orders
 * that were not cancelled. Ties go to the one that brought in more.
 */
export function topProductsOf(
  orders: readonly Order[],
  today: string,
  days: number,
  limit = 5,
): TopProduct[] {
  const from = shiftDay(today, -(days - 1));
  const sums = new Map<string, TopProduct>();
  for (const order of orders) {
    const day = placedOn(order);
    if (day < from || day > today || order.cancelled) continue;
    for (const item of order.items) {
      const row = sums.get(item.productId) ?? {
        name: item.name,
        productId: item.productId,
        count: 0,
        total: 0,
      };
      row.count += item.quantity;
      row.total += item.unitPrice * item.quantity;
      sums.set(item.productId, row);
    }
  }
  return [...sums.values()].sort((a, b) => b.count - a.count || b.total - a.total).slice(0, limit);
}
