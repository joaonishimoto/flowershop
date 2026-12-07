import type { DeliveryDay } from "@/data/schemas/order";
import type { DeliveryConfig } from "@/data/schemas/store-config";

const pad = (value: number) => String(value).padStart(2, "0");

/** Local calendar day of a date, as YYYY-MM-DD. */
export function toIsoDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

type DeliveryRules = Pick<DeliveryConfig, "sameDayCutoffHour" | "closedWeekdays" | "daysAhead"> &
  Pick<Partial<DeliveryConfig>, "specialDays">;

/**
 * Days a customer can choose for delivery, starting today.
 * Today is unavailable after the cutoff hour, and so are the days the store is closed.
 */
export function buildDeliveryDays(now: Date, rules: DeliveryRules): DeliveryDay[] {
  return Array.from({ length: rules.daysAhead }, (_, offset) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const date = toIsoDay(day);
    const special = rules.specialDays?.find((item) => item.date === date);
    // A special date with its own limit opens even on a weekday the shop usually rests.
    const closed = special ? special.closed : rules.closedWeekdays.includes(day.getDay());
    const pastCutoff = offset === 0 && now.getHours() >= rules.sameDayCutoffHour;
    return { date, available: !closed && !pastCutoff };
  });
}

/** The day the customer asked for when it can still be delivered, otherwise the first day that can. */
export function pickDeliveryDate(
  days: readonly DeliveryDay[],
  wanted: string | null,
): string | null {
  const open = days.filter((day) => day.available);
  return open.find((day) => day.date === wanted)?.date ?? open[0]?.date ?? null;
}

type LimitRules = Pick<DeliveryConfig, "slotLimit" | "specialDays">;
type Booked = { deliveryDate: string; deliveryWindow: string };

/** Most orders one window takes on a day, or null when there is no limit. */
export function slotLimitOn(rules: LimitRules, date: string): number | null {
  const special = rules.specialDays?.find((item) => item.date === date);
  return special?.slotLimit ?? rules.slotLimit ?? null;
}

/** How many orders already leave in a window of a day. */
export function slotLoad(orders: readonly Booked[], date: string, window: string): number {
  return orders.filter((order) => order.deliveryDate === date && order.deliveryWindow === window)
    .length;
}

/** True when a window of a day cannot take one more order. */
export function slotIsFull(
  rules: LimitRules,
  orders: readonly Booked[],
  date: string,
  window: string,
): boolean {
  const limit = slotLimitOn(rules, date);
  return limit !== null && slotLoad(orders, date, window) >= limit;
}
