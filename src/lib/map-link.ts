import type { Order } from "@/data/schemas/order";

/** Opens the address in the phone's map app, or in the browser. */
export function mapLink(order: Pick<Order, "address" | "neighborhood">, city: string): string {
  const place = [order.address, order.neighborhood, city].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}
