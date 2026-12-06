import type { Order } from "@/data/schemas/order";

import { toIsoDay } from "./delivery-days";
import { formatDayMonth, formatWeekday } from "./format";

export type DeliveryWindow = { startHour: number; endHour: number };

/** Reads a delivery window written for people, such as "8h às 12h". */
export function parseWindow(text: string): DeliveryWindow | null {
  const hours = [...text.matchAll(/(\d{1,2})\s*h/g)].map((match) => Number(match[1]));
  if (hours.length < 2 || hours[0] >= hours[1] || hours[1] > 24) return null;
  return { startHour: hours[0], endHour: hours[1] };
}

type Deadline = Pick<Order, "deliveryDate" | "deliveryWindow">;

function at(day: string, hour: number): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, hour);
}

/** When an order has to be with the customer: the end of its window, or the end of the day. */
export function deadlineOf(order: Deadline): Date {
  return at(order.deliveryDate, parseWindow(order.deliveryWindow)?.endHour ?? 24);
}

export type Urgency =
  /** Past the end of its window and still not delivered. */
  | "late"
  /** Due within two hours. */
  | "soon"
  | "today"
  | "tomorrow"
  | "later"
  | "done";

const SOON_MS = 2 * 3_600_000;

export function urgencyOf(order: Deadline & Pick<Order, "status">, now: Date): Urgency {
  if (order.status === "delivered") return "done";
  const left = deadlineOf(order).getTime() - now.getTime();
  if (left <= 0) return "late";
  if (left <= SOON_MS) return "soon";
  const today = toIsoDay(now);
  if (order.deliveryDate === today) return "today";
  const tomorrow = toIsoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  return order.deliveryDate === tomorrow ? "tomorrow" : "later";
}

function elapsed(ms: number): string {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.round(hours / 24);
  return days === 1 ? "1 dia" : `${days} dias`;
}

/** The deadline as a person says it: "Hoje 8h às 12h", "Amanhã 13h às 18h", "Atrasado há 40 min". */
export function deadlineLabel(order: Deadline & Pick<Order, "status">, now: Date): string {
  const urgency = urgencyOf(order, now);
  if (urgency === "late") {
    return `Atrasado há ${elapsed(now.getTime() - deadlineOf(order).getTime())}`;
  }
  if (urgency === "soon" || urgency === "today") return `Hoje ${order.deliveryWindow}`;
  if (urgency === "tomorrow") return `Amanhã ${order.deliveryWindow}`;
  const day = `${formatWeekday(order.deliveryDate)}, ${formatDayMonth(order.deliveryDate)}`;
  return urgency === "done" ? day : `${day} · ${order.deliveryWindow}`;
}

/** Sorts orders by deadline, the most urgent first. Ties keep the older order first. */
export function byDeadline(a: Deadline & Pick<Order, "number">, b: typeof a): number {
  return deadlineOf(a).getTime() - deadlineOf(b).getTime() || a.number - b.number;
}
