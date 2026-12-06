import { buildMockOrders } from "@/data/mock/orders";
import type { Order } from "@/data/schemas/order";

/** Orders of a store. `now` anchors the sample data; a real query will not need it. */
export async function listOrders(storeId: string, now: Date): Promise<Order[]> {
  return buildMockOrders(storeId, now);
}
