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

/** What the button that moves an order forward says. */
export function advanceLabelFor(order: Step): string | null {
  if (order.fulfillment === "pickup" && order.status === "ready") return "Entregar ao cliente";
  return advanceLabel[order.status];
}
