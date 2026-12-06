import { mockCustomers } from "@/data/mock/customers";
import { mockProducts } from "@/data/mock/products";
import { mockDeliveryConfigs } from "@/data/mock/store-config";
import { mockStores } from "@/data/mock/stores";
import { orderSchema, type Order, type OrderStatus } from "@/data/schemas/order";
import { toIsoDay } from "@/lib/delivery-days";
import { parseWindow } from "@/lib/order-deadline";

const recipients = ["Helena", "Júlia", "Marta", "Sofia", "Laura", "Clara", "Pedro", "Lucas"];
const messages = [
  "Com todo o meu amor.",
  "Feliz aniversário!",
  "Obrigado por tudo.",
  undefined,
  undefined,
];

/** Day offsets from today, oldest first: two weeks of history plus the days ahead. */
const dayOffsets = [
  -13, -13, -13, -12, -12, -12, -11, -11, -11, -10, -10, -10, -10, -9, -9, -9, -8, -8, -8, -8, -7,
  -7, -7, -6, -6, -5, -5, -4, -4, -4, -3, -3, -2, -2, -2, -1, -1, -1, -1, 0, 0, 0, 0, 0, 0, 1, 1, 1,
  2, 2, 3,
];
/** Steps of today's orders, by where the clock is against their delivery window. */
const duringWindow: OrderStatus[] = ["out_for_delivery", "ready", "in_production", "in_production"];
const beforeWindow: OrderStatus[] = ["in_production", "new", "new"];
/** For this long after a window closes, one order is still on the road: a late one to act on. */
const LATE_HOURS = 3;

function todayStatus(now: Date, window: string, turn: number): OrderStatus {
  const hours = parseWindow(window);
  const hour = now.getHours();
  if (!hours || hour < hours.startHour) return beforeWindow[turn % beforeWindow.length];
  if (hour < hours.endHour) return duringWindow[turn % duringWindow.length];
  return turn === 0 && hour < hours.endHour + LATE_HOURS ? "out_for_delivery" : "delivered";
}

/** Orders are placed on the delivery day or the day before, never in the future. */
function createdAt(now: Date, offset: number, index: number): Date {
  const dayOffset = Math.min(offset, 0) - (index % 2);
  const created = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + dayOffset,
    8 + (index % 9),
    12,
  );
  return created > now ? new Date(now.getTime() - (index + 1) * 60_000) : created;
}

/**
 * Builds sample orders around the current date, so the dashboard always has
 * something due today. The same store and day always give the same orders.
 */
export function buildMockOrders(storeId: string, now: Date): Order[] {
  const products = mockProducts.filter(
    (product) => product.storeId === storeId && product.available,
  );
  const customers = mockCustomers.filter((customer) => customer.storeId === storeId);
  const config = mockDeliveryConfigs.find((item) => item.storeId === storeId);
  if (!config || products.length === 0 || customers.length === 0) return [];
  // A store still on trial has not sold yet: its dashboard starts empty.
  if (mockStores.find((store) => store.id === storeId)?.status === "trial") return [];

  const todayTurns = new Map<string, number>();

  return dayOffsets.map((offset, index) => {
    const product = products[(index * 5 + 1) % products.length];
    const extra = products[(index * 3 + 2) % products.length];
    const customer = customers[(index * 4 + 3) % customers.length];
    const size = product.sizes[index % 3];
    const withExtra = index % 4 === 0;
    const slot = config.slots[index % 2];
    const hood = config.neighborhoods[index % config.neighborhoods.length];
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);

    const items = [
      {
        productId: product.id,
        name: product.name,
        variant: size?.label,
        quantity: 1,
        unitPrice: product.price + (size?.priceDelta ?? 0),
      },
      ...(withExtra
        ? [
            {
              productId: extra.id,
              name: extra.name,
              variant: undefined,
              quantity: 1,
              unitPrice: extra.price,
            },
          ]
        : []),
    ];
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

    const status: OrderStatus =
      offset < 0
        ? "delivered"
        : offset > 0
          ? "new"
          : todayStatus(now, slot.window, todayTurns.get(slot.window) ?? 0);
    if (offset === 0) todayTurns.set(slot.window, (todayTurns.get(slot.window) ?? 0) + 1);
    const pickup = index % 7 === 5;
    const fee = pickup ? 0 : hood.fee;

    return orderSchema.parse({
      id: `${storeId}-order-${index + 1}`,
      storeId,
      number: 1043 - dayOffsets.length + index,
      // An order collected at the shop waits ready: it never goes out on the road.
      status: pickup && status === "out_for_delivery" ? "ready" : status,
      buyerName: customer.name,
      buyerPhone: customer.phone,
      recipientName: `${recipients[index % recipients.length]} ${customer.name.split(" ")[1]}`,
      neighborhood: pickup ? "Retirada na loja" : hood.name,
      address: pickup ? undefined : `Rua das Acácias, ${120 + index * 7}`,
      fulfillment: pickup ? "pickup" : "delivery",
      source: index % 5 === 4 ? "whatsapp" : "storefront",
      deliveryDate: toIsoDay(day),
      deliveryWindow: slot.window,
      items,
      total: subtotal + fee,
      deliveryFee: fee,
      discount: 0,
      cardMessage: messages[index % messages.length],
      anonymous: index % 9 === 0,
      paymentMethod: index % 3 === 0 ? "card" : "pix",
      // Some orders for the next days still wait for the Pix.
      paid: !(offset > 0 && index % 3 === 2),
      createdAt: createdAt(now, offset, index).toISOString(),
    });
  });
}
