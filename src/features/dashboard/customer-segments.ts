import type { Customer } from "@/data/schemas/customer";
import type { Order } from "@/data/schemas/order";
import { daysBetween, nextYearly } from "@/lib/commemorative-dates";

import { customerStats, type CustomerStats } from "./metrics";

/** Ready-made groups of customers, each one a reason to get in touch. */
export const customerSegments = ["once", "inactive", "date", "top"] as const;
export type CustomerSegment = (typeof customerSegments)[number];
export const customerSegmentLabel: Record<CustomerSegment, string> = {
  once: "Compraram uma vez",
  inactive: "Não compram há 60 dias",
  date: "Data chegando",
  top: "Maiores compradores",
};

export const INACTIVE_DAYS = 60;
export const DATE_SOON_DAYS = 30;
const TOP_COUNT = 5;

export type NextDate = { label: string; date: string; daysLeft: number };
export type CustomerRow = {
  customer: Customer;
  stats: CustomerStats;
  /** The last order placed, the one "repeat last order" copies. */
  lastOrder: Order | null;
  /** Days since the last order, or null for someone who never bought. */
  daysAway: number | null;
  /** The closest important date, whenever it falls. */
  nextDate: NextDate | null;
  segments: CustomerSegment[];
};

export const isSegment = (value: string | null): value is CustomerSegment =>
  customerSegments.some((segment) => segment === value);

/** Every customer with what they bought and the groups they fall in, biggest buyers first. */
export function customerRows(
  customers: readonly Customer[],
  orders: readonly Order[],
  today: string,
): CustomerRow[] {
  const rows = customers
    .map((customer) => {
      const stats = customerStats(orders, customer);
      const lastOrder = stats.orders.reduce<Order | null>(
        (latest, order) =>
          latest === null || (order.createdAt ?? "") > (latest.createdAt ?? "") ? order : latest,
        null,
      );
      const nextDate = customer.importantDates
        .map((item) => {
          const date = nextYearly(today, item.month, item.day);
          return { label: item.label, date, daysLeft: daysBetween(today, date) };
        })
        .reduce<NextDate | null>(
          (soonest, item) =>
            soonest === null || item.daysLeft < soonest.daysLeft ? item : soonest,
          null,
        );
      const daysAway = stats.lastOrderDay ? daysBetween(stats.lastOrderDay, today) : null;
      return { customer, stats, lastOrder, daysAway, nextDate };
    })
    .sort((a, b) => b.stats.total - a.stats.total);

  return rows.map((row, index) => ({
    ...row,
    segments: customerSegments.filter((segment) => {
      if (segment === "once") return row.stats.orders.length === 1;
      if (segment === "inactive") return row.daysAway !== null && row.daysAway >= INACTIVE_DAYS;
      if (segment === "date")
        return row.nextDate !== null && row.nextDate.daysLeft <= DATE_SOON_DAYS;
      return index < TOP_COUNT && row.stats.total > 0;
    }),
  }));
}
