import type { Order } from "@/data/schemas/order";
import { commemorativeDatesBetween, daysBetween } from "@/lib/commemorative-dates";

import { placedOn, shiftDay } from "./metrics";

export const analysisPeriods = ["30", "90", "365"] as const;
export type AnalysisPeriod = (typeof analysisPeriods)[number];
export const isAnalysisPeriod = (value: string | null): value is AnalysisPeriod =>
  analysisPeriods.some((period) => period === value);

export type Totals = {
  revenue: number;
  orders: number;
  ticket: number;
  /** Share (0 to 1) of the orders placed by someone who had bought before. */
  returning: number;
};

export type Bucket = {
  key: string;
  /** First day of the bucket. */
  from: string;
  /** Last day of the bucket. */
  to: string;
  revenue: number;
  orders: number;
  deliveries: number;
  pickups: number;
};

export type Ranked = { key: string; label: string; orders: number; revenue: number };
export type TopCustomer = Ranked & { lastDay: string };
export type PeakDay = { day: string; revenue: number; orders: number; occasion?: string };
export type Occasion = {
  name: string;
  date: string;
  revenue: number;
  orders: number;
  lift: number;
};

export type Analysis = {
  from: string;
  today: string;
  /** How the buckets are cut: days for a month, weeks for a quarter, months for a year. */
  grain: "day" | "week" | "month";
  current: Totals;
  /** The same length of time before, or null when the store has no sales that far back. */
  previous: Totals | null;
  buckets: Bucket[];
  /** Average orders on each weekday, Sunday first, and the revenue of each. */
  weekdays: { orders: number; revenue: number }[];
  /** Orders placed in each hour of the day, 0 to 23. */
  hours: number[];
  peakDays: PeakDay[];
  occasions: Occasion[];
  neighborhoods: Ranked[];
  couriers: Ranked[];
  windows: Ranked[];
  customers: TopCustomer[];
  /** Share (0 to 1) of the revenue that came from the five best customers. */
  topShare: number;
  channels: { storefront: Ranked; whatsapp: Ranked };
  fulfillment: { deliveries: number; pickups: number };
};

/** The days before a commemorative date that sell for it. */
const OCCASION_DAYS = 7;

const live = (order: Order) => !order.cancelled;
const customerKey = (order: Order) => order.buyerPhone?.replace(/\D/g, "") || order.buyerName;
const isPickup = (order: Order) => order.fulfillment === "pickup";

function totalsOf(placed: readonly Order[], seenBefore: (order: Order) => boolean): Totals {
  const revenue = placed.reduce((sum, order) => sum + order.total, 0);
  const returning = placed.filter(seenBefore).length;
  return {
    revenue,
    orders: placed.length,
    ticket: placed.length > 0 ? Math.round(revenue / placed.length) : 0,
    returning: placed.length > 0 ? returning / placed.length : 0,
  };
}

/** Groups orders by a key and adds them up, biggest first. */
function rank(
  orders: readonly Order[],
  keyOf: (order: Order) => string | undefined,
  by: "orders" | "revenue" = "revenue",
): Ranked[] {
  const rows = new Map<string, Ranked>();
  for (const order of orders) {
    const key = keyOf(order);
    if (!key) continue;
    const row = rows.get(key) ?? { key, label: key, orders: 0, revenue: 0 };
    row.orders += 1;
    row.revenue += order.total;
    rows.set(key, row);
  }
  return [...rows.values()].sort((a, b) => b[by] - a[by] || b.orders - a.orders);
}

/** The Monday on or before a day. */
function weekStart(day: string): string {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return shiftDay(day, -((weekday + 6) % 7));
}

function bucketsFor(from: string, today: string, grain: Analysis["grain"]): Bucket[] {
  const empty = (start: string, end: string): Bucket => ({
    key: start,
    from: start,
    to: end > today ? today : end,
    revenue: 0,
    orders: 0,
    deliveries: 0,
    pickups: 0,
  });
  const buckets: Bucket[] = [];
  if (grain === "day") {
    for (let day = from; day <= today; day = shiftDay(day, 1)) buckets.push(empty(day, day));
  } else if (grain === "week") {
    for (let start = weekStart(from); start <= today; start = shiftDay(start, 7)) {
      buckets.push(empty(start < from ? from : start, shiftDay(start, 6)));
    }
  } else {
    let month = from.slice(0, 7);
    while (month <= today.slice(0, 7)) {
      const [year, number] = month.split("-").map(Number);
      const next =
        number === 12 ? `${year + 1}-01` : `${year}-${String(number + 1).padStart(2, "0")}`;
      const start = `${month}-01` < from ? from : `${month}-01`;
      buckets.push(empty(start, shiftDay(`${next}-01`, -1)));
      month = next;
    }
  }
  return buckets;
}

/**
 * What a period of sales says, cut the ways a flower shop decides with:
 * when people buy, for which dates, where deliveries go, who comes back.
 */
export function analyze(orders: readonly Order[], today: string, period: AnalysisPeriod): Analysis {
  const length = Number(period);
  const from = shiftDay(today, -(length - 1));
  const previousFrom = shiftDay(from, -length);
  const grain = length <= 31 ? "day" : length <= 120 ? "week" : "month";

  const alive = orders.filter(live);
  const inRange = (start: string, end: string) =>
    alive.filter((order) => {
      const day = placedOn(order);
      return day >= start && day <= end;
    });
  const placed = inRange(from, today);
  const before = inRange(previousFrom, shiftDay(from, -1));

  // First order of each customer, to tell a new buyer from one coming back.
  const firstOrder = new Map<string, string>();
  for (const order of alive) {
    const key = customerKey(order);
    const at = order.createdAt ?? order.deliveryDate;
    const known = firstOrder.get(key);
    if (!known || at < known) firstOrder.set(key, at);
  }
  const seenBefore = (order: Order) =>
    (firstOrder.get(customerKey(order)) ?? "") < (order.createdAt ?? order.deliveryDate);

  const buckets = bucketsFor(from, today, grain);
  const bucketOf = (day: string) =>
    buckets.find((bucket) => day >= bucket.from && day <= bucket.to);
  for (const order of placed) {
    const bucket = bucketOf(placedOn(order));
    if (!bucket) continue;
    bucket.revenue += order.total;
    bucket.orders += 1;
  }
  // Deliveries count on the day they go out, which is what the courier plans for.
  const delivered = alive.filter(
    (order) => order.deliveryDate >= from && order.deliveryDate <= today,
  );
  for (const order of delivered) {
    const bucket = bucketOf(order.deliveryDate);
    if (!bucket) continue;
    if (isPickup(order)) bucket.pickups += 1;
    else bucket.deliveries += 1;
  }

  const weekdayCount = Array.from({ length: 7 }, () => 0);
  for (let day = from; day <= today; day = shiftDay(day, 1)) {
    weekdayCount[new Date(`${day}T00:00:00Z`).getUTCDay()] += 1;
  }
  const weekdays = weekdayCount.map(() => ({ orders: 0, revenue: 0 }));
  const hours = Array.from({ length: 24 }, () => 0);
  const byDay = new Map<string, { revenue: number; orders: number }>();
  for (const order of placed) {
    const day = placedOn(order);
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
    weekdays[weekday].orders += 1;
    weekdays[weekday].revenue += order.total;
    if (order.createdAt) hours[new Date(order.createdAt).getHours()] += 1;
    const sum = byDay.get(day) ?? { revenue: 0, orders: 0 };
    sum.revenue += order.total;
    sum.orders += 1;
    byDay.set(day, sum);
  }
  for (const [index, sum] of weekdays.entries()) {
    const days = Math.max(weekdayCount[index], 1);
    sum.orders /= days;
    sum.revenue /= days;
  }

  const dates = commemorativeDatesBetween(from, shiftDay(today, OCCASION_DAYS));
  const occasionOf = (day: string) =>
    dates.find((date) => {
      const ahead = daysBetween(day, date.date);
      return ahead >= 0 && ahead < OCCASION_DAYS;
    })?.name;
  const peakDays = [...byDay.entries()]
    .map(([day, sum]) => ({ day, ...sum, occasion: occasionOf(day) }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // A commemorative date against a normal week of the same period.
  const current = totalsOf(placed, seenBefore);
  const normalWeek = (current.revenue / length) * OCCASION_DAYS;
  const occasions = dates
    .filter((date) => date.date <= today && shiftDay(date.date, -(OCCASION_DAYS - 1)) >= from)
    .map((date) => {
      const week = inRange(shiftDay(date.date, -(OCCASION_DAYS - 1)), date.date);
      const revenue = week.reduce((sum, order) => sum + order.total, 0);
      return {
        ...date,
        revenue,
        orders: week.length,
        lift: normalWeek > 0 ? revenue / normalWeek : 0,
      };
    })
    .sort((a, b) => b.lift - a.lift);

  const outgoing = delivered.filter((order) => !isPickup(order));
  const customers = rank(placed, customerKey).map((row) => {
    const own = placed.filter((order) => customerKey(order) === row.key);
    return {
      ...row,
      label: own[0]?.buyerName ?? row.key,
      lastDay: own.map(placedOn).sort().at(-1) ?? today,
    };
  });
  const topRevenue = customers.slice(0, 5).reduce((sum, row) => sum + row.revenue, 0);
  const channel = (source: "storefront" | "whatsapp"): Ranked => {
    const own = placed.filter((order) => (order.source ?? "storefront") === source);
    return {
      key: source,
      label: source === "storefront" ? "Vitrine" : "WhatsApp",
      orders: own.length,
      revenue: own.reduce((sum, order) => sum + order.total, 0),
    };
  };

  return {
    from,
    today,
    grain,
    current,
    // A comparison with months the store did not sell in yet would only read as a huge jump.
    previous: alive.some((order) => placedOn(order) <= previousFrom)
      ? totalsOf(before, seenBefore)
      : null,
    buckets,
    weekdays,
    hours,
    peakDays,
    occasions,
    neighborhoods: rank(
      placed.filter((order) => !isPickup(order)),
      (order) => order.neighborhood,
    ),
    couriers: rank(outgoing, (order) => order.courier, "orders"),
    windows: rank(outgoing, (order) => order.deliveryWindow, "orders"),
    customers: customers.slice(0, 5),
    topShare: current.revenue > 0 ? topRevenue / current.revenue : 0,
    channels: { storefront: channel("storefront"), whatsapp: channel("whatsapp") },
    fulfillment: {
      deliveries: outgoing.length,
      pickups: delivered.length - outgoing.length,
    },
  };
}
