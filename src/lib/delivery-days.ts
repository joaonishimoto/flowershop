import type { DeliveryDay } from "@/data/schemas/order";
import type { DeliveryConfig } from "@/data/schemas/store-config";

const pad = (value: number) => String(value).padStart(2, "0");

/** Local calendar day of a date, as YYYY-MM-DD. */
export function toIsoDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

type DeliveryRules = Pick<DeliveryConfig, "sameDayCutoffHour" | "closedWeekdays" | "daysAhead">;

/**
 * Days a customer can choose for delivery, starting today.
 * Today is unavailable after the cutoff hour, and so are the days the store is closed.
 */
export function buildDeliveryDays(now: Date, rules: DeliveryRules): DeliveryDay[] {
  return Array.from({ length: rules.daysAhead }, (_, offset) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const closed = rules.closedWeekdays.includes(day.getDay());
    const pastCutoff = offset === 0 && now.getHours() >= rules.sameDayCutoffHour;
    return { date: toIsoDay(day), available: !closed && !pastCutoff };
  });
}
