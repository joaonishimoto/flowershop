import type { Order } from "@/data/schemas/order";
import { byDeadline, urgencyOf } from "@/lib/order-deadline";

/** The piles of orders that ask for something from the shop right now. */
export const queues = ["novos", "atrasados", "produzir-hoje", "prontos", "a-pagar"] as const;
export type Queue = (typeof queues)[number];

export const queueLabel: Record<Queue, string> = {
  novos: "Novos para confirmar",
  atrasados: "Atrasados",
  "produzir-hoje": "Para produzir hoje",
  prontos: "Prontos para sair",
  "a-pagar": "Aguardando pagamento",
};

export const isQueue = (value: string | null): value is Queue => queues.includes(value as Queue);

export function inQueue(order: Order, queue: Queue, now: Date, today: string): boolean {
  switch (queue) {
    case "novos":
      return order.status === "new";
    case "atrasados":
      return urgencyOf(order, now) === "late";
    case "produzir-hoje":
      return (
        (order.status === "new" || order.status === "in_production") && order.deliveryDate <= today
      );
    case "prontos":
      return order.status === "ready";
    case "a-pagar":
      return order.paid === false;
  }
}

export function countQueues(orders: readonly Order[], now: Date, today: string) {
  return Object.fromEntries(
    queues.map((queue) => [
      queue,
      orders.filter((order) => inQueue(order, queue, now, today)).length,
    ]),
  ) as Record<Queue, number>;
}

/** The open order with the closest deadline: what to look at first. */
export function mostUrgent(orders: readonly Order[]): Order | null {
  return orders.filter((order) => order.status !== "delivered").sort(byDeadline)[0] ?? null;
}

export type WindowLoad = { window: string; total: number; done: number; pickups: number };

/** Orders of a day by delivery window, in the order of the day. Empty windows are left out. */
export function loadByWindow(
  orders: readonly Order[],
  day: string,
  windows: readonly string[],
): WindowLoad[] {
  const ofDay = orders.filter((order) => order.deliveryDate === day);
  return [...new Set([...windows, ...ofDay.map((order) => order.deliveryWindow)])]
    .map((window) => {
      const inWindow = ofDay.filter((order) => order.deliveryWindow === window);
      return {
        window,
        total: inWindow.length,
        // From ready on, the bench is done with it.
        done: inWindow.filter((order) => order.status !== "new" && order.status !== "in_production")
          .length,
        pickups: inWindow.filter((order) => order.fulfillment === "pickup").length,
      };
    })
    .filter((load) => load.total > 0);
}

/** Quick filters of the orders screen. They narrow the list and can be combined. */
export const orderFilters = [
  "hoje",
  "amanha",
  "atrasados",
  "entrega",
  "retirada",
  "a-pagar",
] as const;
export type OrderFilter = (typeof orderFilters)[number];

export const orderFilterLabel: Record<OrderFilter, string> = {
  hoje: "Hoje",
  amanha: "Amanhã",
  atrasados: "Atrasados",
  entrega: "Entrega",
  retirada: "Retirada",
  "a-pagar": "A pagar",
};

/** Filters that answer the same question, so only one of each pair is on at a time. */
const exclusive: OrderFilter[][] = [
  ["hoje", "amanha"],
  ["entrega", "retirada"],
];

export function parseFilters(text: string | null): OrderFilter[] {
  const wanted = (text ?? "").split(",");
  return orderFilters.filter((filter) => wanted.includes(filter));
}

export function toggleFilter(active: readonly OrderFilter[], filter: OrderFilter): OrderFilter[] {
  if (active.includes(filter)) return active.filter((item) => item !== filter);
  const rivals = exclusive.find((group) => group.includes(filter)) ?? [];
  return [...active.filter((item) => !rivals.includes(item)), filter];
}

export function matchesFilter(order: Order, filter: OrderFilter, now: Date): boolean {
  switch (filter) {
    case "hoje": {
      const urgency = urgencyOf(order, now);
      return urgency === "today" || urgency === "soon";
    }
    case "amanha":
      return urgencyOf(order, now) === "tomorrow";
    case "atrasados":
      return urgencyOf(order, now) === "late";
    case "entrega":
      return order.fulfillment !== "pickup";
    case "retirada":
      return order.fulfillment === "pickup";
    case "a-pagar":
      return order.paid === false;
  }
}

/** Open orders by deadline, then the delivered ones, newest first. */
export function byWorkOrder(a: Order, b: Order): number {
  const doneA = a.status === "delivered";
  const doneB = b.status === "delivered";
  if (doneA !== doneB) return doneA ? 1 : -1;
  return doneA ? b.number - a.number : byDeadline(a, b);
}
