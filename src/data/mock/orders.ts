import { mockCustomers } from "@/data/mock/customers";
import { mockProducts } from "@/data/mock/products";
import { mockDeliveryConfigs } from "@/data/mock/store-config";
import { buildOrderHistory } from "@/data/mock/order-history";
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
/**
 * Older single orders, in days before today, from customers who have not come
 * back: the ones the shop wants to call again.
 */
const oldOffsets = [-200, -131, -96, -72, -64];
/** How many customers keep buying. The others only show up in the old orders. */
const REGULARS = 11;
const couriers = ["Carlos", "Renata", "Carlos", "Diego"];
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

/** Real streets of each sample area, so the addresses (and the map) look like a real day. */
const streetsByArea: Record<string, string[]> = {
  Moema: ["Av. Ibirapuera", "Alameda dos Maracatins", "Rua Canário", "Av. Jamaris"],
  "Vila Mariana": [
    "Rua Domingos de Morais",
    "Rua Joaquim Távora",
    "Rua Vergueiro",
    "Rua França Pinto",
  ],
  Pinheiros: [
    "Rua dos Pinheiros",
    "Rua Teodoro Sampaio",
    "Rua Cardeal Arcoverde",
    "Rua Fradique Coutinho",
  ],
  "Itaim Bibi": [
    "Rua Joaquim Floriano",
    "Rua Tabapuã",
    "Rua Bandeira Paulista",
    "Rua Pedroso Alvarenga",
  ],
  Santana: [
    "Rua Voluntários da Pátria",
    "Av. Cruzeiro do Sul",
    "Rua Dr. César",
    "Rua Alfredo Pujol",
  ],
  "Zona Sul de BH": ["Rua Pernambuco", "Rua Antônio de Albuquerque", "Rua Curitiba", "Rua Paraíba"],
  "Demais regiões de BH": ["Av. Afonso Pena", "Rua da Bahia", "Av. Amazonas", "Rua Espírito Santo"],
  "Nova Lima": ["Alameda Oscar Niemeyer", "Rua Bento Freitas", "Av. José Bernardo de Barros"],
  Centro: [
    "Rua XV de Novembro",
    "Rua Marechal Deodoro",
    "Rua Emiliano Perneta",
    "Rua Voluntários da Pátria",
  ],
  Batel: ["Av. do Batel", "Rua Comendador Araújo", "Rua Bispo Dom José", "Alameda Dom Pedro II"],
  "Água Verde": ["Av. República Argentina", "Rua Chile", "Av. Água Verde", "Rua Brasílio Itiberê"],
  Cabral: ["Rua Mateus Leme", "Av. Paraná", "Rua Augusto Stresser", "Rua Holanda"],
};
const fallbackStreets = ["Rua das Flores", "Av. Brasil", "Rua São Paulo", "Rua Santos Dumont"];

/** A varied street and number for a delivery in an area. */
function sampleAddress(area: string, turn: number): string {
  const streets = streetsByArea[area] ?? fallbackStreets;
  const street = streets[(turn * 3 + Math.floor(turn / streets.length)) % streets.length];
  return `${street}, ${80 + ((turn * 137) % 1900)}`;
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
  const regulars = customers.slice(0, REGULARS);
  const gone = customers.slice(REGULARS);

  const lapsed = oldOffsets.slice(0, gone.length + 1);
  const history = buildOrderHistory({
    storeId,
    now,
    products,
    regulars,
    config,
    nextNumber: 1043 - dayOffsets.length - lapsed.length,
  });

  const sample = [...lapsed, ...dayOffsets].map((offset, position, all) => {
    // The recent orders keep the same numbers and contents with or without the old ones.
    const index = position - (all.length - dayOffsets.length);
    const old = index < 0;
    const turn = old ? position : index;
    const product = products[(turn * 5 + 1) % products.length];
    const extra = products[(turn * 3 + 2) % products.length];
    // The first of the lapsed customers bought twice, the others once.
    const customer = old
      ? gone[Math.max(position - 1, 0) % gone.length]
      : regulars[(index * 4 + 3) % regulars.length];
    const size = product.sizes[turn % 3];
    const withExtra = !old && index % 4 === 0;
    const slot = config.slots[turn % 2];
    const hood = config.neighborhoods[turn % config.neighborhoods.length];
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
    const pickup = !old && index % 7 === 5;
    const fee = pickup ? 0 : hood.fee;

    return orderSchema.parse({
      id: old ? `${storeId}-order-old-${position + 1}` : `${storeId}-order-${index + 1}`,
      storeId,
      number: 1043 - dayOffsets.length + index,
      // An order collected at the shop waits ready: it never goes out on the road.
      status: pickup && status === "out_for_delivery" ? "ready" : status,
      buyerName: customer.name,
      buyerPhone: customer.phone,
      recipientName: `${recipients[turn % recipients.length]} ${customer.name.split(" ")[1]}`,
      neighborhood: pickup ? "Retirada na loja" : hood.name,
      address: pickup ? undefined : sampleAddress(hood.name, turn),
      fulfillment: pickup ? "pickup" : "delivery",
      source: turn % 5 === 4 ? "whatsapp" : "storefront",
      deliveryDate: toIsoDay(day),
      deliveryWindow: slot.window,
      items,
      total: subtotal + fee,
      deliveryFee: fee,
      discount: 0,
      cardMessage: messages[turn % messages.length],
      anonymous: !old && index % 9 === 0,
      paymentMethod: turn % 3 === 0 ? "card" : "pix",
      // Who took the finished deliveries, so the analysis can count each courier's stops.
      courier: offset < 0 && !pickup ? couriers[turn % couriers.length] : undefined,
      // Some orders for the next days still wait for the Pix.
      paid: !(offset > 0 && index % 3 === 2),
      createdAt: createdAt(now, offset, turn).toISOString(),
    });
  });
  return [...history, ...sample];
}
