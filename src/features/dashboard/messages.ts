import type { Customer } from "@/data/schemas/customer";
import type { Order } from "@/data/schemas/order";
import { formatDayMonth } from "@/lib/format";

const firstName = (name: string) => name.split(" ")[0];

/** The moments the shop writes to a customer about an order. */
export const orderMoments = ["confirmed", "out", "delivered"] as const;
export type OrderMoment = (typeof orderMoments)[number];
export type MessageKey = OrderMoment | "reminder" | "comeback";

export const messageLabel: Record<MessageKey, string> = {
  confirmed: "Pedido confirmado",
  out: "Saiu para entrega",
  delivered: "Entregue",
  reminder: "Data chegando",
  comeback: "Faz tempo que não compra",
};

/** Words in braces are filled in for each customer and order. */
export const defaultMessages: Record<MessageKey, string> = {
  confirmed:
    "Oi, {nome}! Aqui é da {loja}. Recebemos o seu pedido Nº {pedido} e já vamos preparar. {quando}.",
  out: "Oi, {nome}! O seu pedido Nº {pedido} {saiu}.",
  delivered:
    "Oi, {nome}! O pedido Nº {pedido} foi entregue a {para}. Obrigado por comprar com a {loja}!",
  reminder:
    "Oi, {nome}! Aqui é da {loja}. Vi que o {data} está chegando, dia {dia}. Quer que eu já deixe as flores reservadas?",
  comeback:
    "Oi, {nome}! Aqui é da {loja}. Faz um tempo que você não passa por aqui. Chegaram flores novas esta semana, quer que eu te mostre?",
};

export const messagePlaceholders: Record<MessageKey, string[]> = {
  confirmed: ["nome", "loja", "pedido", "quando"],
  out: ["nome", "pedido", "saiu"],
  delivered: ["nome", "pedido", "para", "loja"],
  reminder: ["nome", "loja", "data", "dia"],
  comeback: ["nome", "loja"],
};

export function fillMessage(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);
}

type Templates = Partial<Record<MessageKey, string>>;

/** What the shop writes to the buyer at a moment of the order. */
export function orderMessage(
  moment: OrderMoment,
  order: Order,
  storeName: string,
  templates: Templates = {},
): string {
  const pickup = order.fulfillment === "pickup";
  const day = formatDayMonth(order.deliveryDate);
  return fillMessage(templates[moment] ?? defaultMessages[moment], {
    nome: firstName(order.buyerName),
    loja: storeName,
    pedido: String(order.number),
    para: order.recipientName,
    quando: pickup
      ? `Retirada na loja dia ${day}, ${order.deliveryWindow}`
      : `Entrega dia ${day}, ${order.deliveryWindow}`,
    saiu: pickup
      ? "está pronto para retirada na loja"
      : `saiu para entrega agora e chega no horário combinado (${order.deliveryWindow})`,
  });
}

/** What the shop writes to a customer whose important date is coming up. */
export function reminderMessage(
  customer: Pick<Customer, "name">,
  storeName: string,
  date: { label: string; date: string },
  templates: Templates = {},
): string {
  return fillMessage(templates.reminder ?? defaultMessages.reminder, {
    nome: firstName(customer.name),
    loja: storeName,
    data: date.label.charAt(0).toLowerCase() + date.label.slice(1),
    dia: formatDayMonth(date.date),
  });
}

/** What the shop writes to a customer who has not bought for a while, or just to say hello. */
export function comebackMessage(
  customer: Pick<Customer, "name">,
  storeName: string,
  templates: Templates = {},
): string {
  return fillMessage(templates.comeback ?? defaultMessages.comeback, {
    nome: firstName(customer.name),
    loja: storeName,
  });
}

/** The message that fits the step an order is in. */
export function momentFor(status: Order["status"]): OrderMoment {
  if (status === "delivered") return "delivered";
  return status === "out_for_delivery" || status === "ready" ? "out" : "confirmed";
}
