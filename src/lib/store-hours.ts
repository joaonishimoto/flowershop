import type { DeliveryConfig } from "@/data/schemas/store-config";
import type { OpeningHours } from "@/data/schemas/storefront";

type SameDayRules = Pick<DeliveryConfig, "sameDayCutoffHour" | "closedWeekdays">;

export type SameDayWindow = {
  /** True while an order placed now can still be delivered today. */
  today: boolean;
  /** Minutes left to order for today. Zero when it is too late. */
  minutesLeft: number;
};

export function sameDayWindow(now: Date, rules: SameDayRules): SameDayWindow {
  if (rules.closedWeekdays.includes(now.getDay())) return { today: false, minutesLeft: 0 };
  const minutesLeft = rules.sameDayCutoffHour * 60 - (now.getHours() * 60 + now.getMinutes());
  return minutesLeft > 0 ? { today: true, minutesLeft } : { today: false, minutesLeft: 0 };
}

/** Time left as people say it: "2h10min", "45min". */
export function formatTimeLeft(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}min`;
  return rest === 0 ? `${hours}h` : `${hours}h${String(rest).padStart(2, "0")}min`;
}

export type OpenStatus = {
  open: boolean;
  /** The row of the timetable that covers today, if the shop opens today. */
  today: OpeningHours | undefined;
  /** Hour the shop opens next, when it is closed. */
  opensAt: number | undefined;
};

export function openStatus(now: Date, hours: readonly OpeningHours[]): OpenStatus {
  const today = hours.find((row) => row.weekdays.includes(now.getDay()));
  const hour = now.getHours();
  const open = today !== undefined && hour >= today.opens && hour < today.closes;
  if (open) return { open, today, opensAt: undefined };
  if (today && hour < today.opens) return { open, today, opensAt: today.opens };
  // Closed for the day: find the next day that opens.
  for (let offset = 1; offset <= 7; offset += 1) {
    const next = hours.find((row) => row.weekdays.includes((now.getDay() + offset) % 7));
    if (next) return { open, today, opensAt: next.opens };
  }
  return { open, today, opensAt: undefined };
}

/** "8h às 19h" */
export function formatHours(row: OpeningHours): string {
  return `${row.opens}h às ${row.closes}h`;
}
