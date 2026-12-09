import type { Order } from "@/data/schemas/order";
import { toast } from "@/design-system/components/toast";
import { routes } from "@/lib/routes";

/** The full address of a delivery's courier page, ready to send on WhatsApp. */
export function courierLink(slug: string, orderId: string): string {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}${routes.courier(slug, orderId)}`;
}

/** Copies the page where the courier sees this stop and marks it as delivered. */
export async function copyCourierLink(slug: string, order: Pick<Order, "id" | "number">) {
  try {
    await navigator.clipboard.writeText(courierLink(slug, order.id));
    toast(`Link do entregador do pedido Nº ${order.number} copiado`);
  } catch {
    toast("Não foi possível copiar o link. Tente de novo.");
  }
}
