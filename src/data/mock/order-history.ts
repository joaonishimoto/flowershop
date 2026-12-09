import type { Customer } from "@/data/schemas/customer";
import type { Product } from "@/data/schemas/product";
import type { DeliveryConfig } from "@/data/schemas/store-config";
import { orderSchema, type Order } from "@/data/schemas/order";
import { toIsoDay } from "@/lib/delivery-days";

/** How far back the sample history goes: a little over a year, so last Christmas shows. */
export const HISTORY_DAYS = 400;
/** The history stops where the detailed recent sample begins. */
const RECENT_DAYS = 14;

/** Orders per weekday, Sunday first: Friday and Saturday carry the week, Sunday is quiet. */
const weekdayWeight = [0.45, 0.8, 0.9, 1, 1.15, 1.7, 1.45];
/** Orders per month, January first: slow start of the year, strong May and December. */
const monthWeight = [0.7, 0.75, 1.05, 0.95, 1.35, 1.2, 0.85, 1, 0.9, 0.95, 1.05, 1.35];

/** Days before each date that sell more, and how much more on the date's eve. */
const peaks: { month: number; day: (year: number) => number; lift: number; lead: number }[] = [
  { month: 2, day: () => 8, lift: 3, lead: 2 },
  // Second Sunday of May.
  { month: 4, day: (year) => secondSunday(year, 4), lift: 6, lead: 4 },
  { month: 5, day: () => 12, lift: 4.5, lead: 3 },
  { month: 7, day: (year) => secondSunday(year, 7), lift: 1.8, lead: 2 },
  { month: 10, day: () => 2, lift: 2.2, lead: 2 },
  { month: 11, day: () => 24, lift: 2.6, lead: 4 },
];

function secondSunday(year: number, month: number): number {
  const first = new Date(year, month, 1).getDay();
  return 1 + ((7 - first) % 7) + 7;
}

/** How much a day sells beyond its weekday and month: the eve of a commemorative date. */
function peakLift(day: Date): number {
  for (const peak of peaks) {
    const date = new Date(day.getFullYear(), peak.month, peak.day(day.getFullYear()));
    const before = Math.round((date.getTime() - day.getTime()) / 86_400_000);
    if (before >= 0 && before <= peak.lead) {
      return 1 + (peak.lift - 1) * (1 - before / (peak.lead + 1));
    }
  }
  return 1;
}

/** Small, repeatable random numbers, so the same store always gets the same history. */
function randomFrom(seed: string) {
  let state = [...seed].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) >>> 0;
    return state / 4_294_967_296;
  };
}

/** Picks one of `weights`' positions, heavier ones more often. */
function weighted(random: () => number, weights: readonly number[]): number {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = random() * total;
  for (const [index, weight] of weights.entries()) {
    roll -= weight;
    if (roll <= 0) return index;
  }
  return weights.length - 1;
}

/** Hour an order comes in: mornings, and evenings after work. */
const hourWeight = [
  0, 0, 0, 0, 0, 0, 0, 0.3, 1, 1.6, 1.7, 1.3, 1, 1, 1, 1.1, 1, 1, 1.2, 1.6, 1.8, 1.4, 0.7, 0.2,
];

const couriers = ["Carlos", "Renata", "Diego"];
const firstNames = [
  "Paula",
  "Marcos",
  "Sílvia",
  "Rodrigo",
  "Tatiane",
  "Bruno",
  "Vanessa",
  "Thiago",
];
const lastNames = ["Oliveira", "Ribeiro", "Moura", "Cardoso", "Freitas", "Lopes", "Batista"];

type HistoryInput = {
  storeId: string;
  now: Date;
  products: readonly Product[];
  regulars: readonly Customer[];
  config: DeliveryConfig;
  /** Number of the first recent order: the history counts up to just before it. */
  nextNumber: number;
};

/**
 * A year of finished orders before the recent sample, shaped like a real
 * flower shop's: busy Fridays, the rush before Mother's Day, regulars who come
 * back, a few busy neighbourhoods. Gives the analysis something true to show.
 */
export function buildOrderHistory({
  storeId,
  now,
  products,
  regulars,
  config,
  nextNumber,
}: HistoryInput): Order[] {
  const random = randomFrom(storeId);
  const drafts: Omit<Order, "number">[] = [];
  // Earlier products sell more, like a real catalogue's best-sellers.
  const productWeight = products.map((_, index) => 1 / (index + 1.5));
  // A few customers buy most: the first regulars weigh more.
  const regularWeight = regulars.map((_, index) => 1 / Math.sqrt(index + 2));
  const hoods = config.neighborhoods;
  const hoodWeight = hoods.map((_, index) => [3.2, 2.1, 1.4, 0.9, 0.6][index] ?? 0.5);

  for (let back = HISTORY_DAYS; back >= RECENT_DAYS; back -= 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
    // The shop grows: a year ago it sold about two thirds of what it sells now.
    const growth = 0.65 + 0.35 * (1 - back / HISTORY_DAYS);
    const expected =
      1.5 * weekdayWeight[day.getDay()] * monthWeight[day.getMonth()] * peakLift(day) * growth;
    const count = Math.floor(expected + random());

    for (let turn = 0; turn < count; turn += 1) {
      const id = `${storeId}-order-h${back}-${turn}`;
      const product = products[weighted(random, productWeight)];
      const size = product.sizes[weighted(random, [3, 2, 1])];
      const regular = random() < 0.4;
      const buyer = regular ? regulars[weighted(random, regularWeight)] : null;
      const walkIn = `${firstNames[Math.floor(random() * firstNames.length)]} ${
        lastNames[Math.floor(random() * lastNames.length)]
      }`;
      const pickup = random() < 0.14;
      const hood = hoods[weighted(random, hoodWeight)];
      const slot = config.slots[weighted(random, [1.3, 1])] ?? config.slots[0];
      // Bought the same day, the day before or, before a big date, a few days ahead.
      const ahead = weighted(random, peakLift(day) > 1.5 ? [1, 2, 2, 1] : [3, 2, 0.5, 0]);
      const placed = new Date(day);
      placed.setDate(placed.getDate() - ahead);
      placed.setHours(weighted(random, hourWeight), Math.floor(random() * 60));
      const fee = pickup ? 0 : hood.fee;
      const price = product.price + (size?.priceDelta ?? 0);
      // The storefront took over from WhatsApp along the year.
      const fromSite = random() < 0.45 + 0.3 * (1 - back / HISTORY_DAYS);

      drafts.push({
        id,
        storeId,
        status: "delivered",
        buyerName: buyer?.name ?? walkIn,
        buyerPhone:
          buyer?.phone ?? `(11) 9${String(10_000_000 + Math.floor(random() * 89_999_999))}`,
        recipientName: walkIn,
        neighborhood: pickup ? "Retirada na loja" : hood.name,
        address: pickup ? undefined : `${hood.name}, ${100 + Math.floor(random() * 1800)}`,
        fulfillment: pickup ? "pickup" : "delivery",
        source: fromSite ? "storefront" : "whatsapp",
        deliveryDate: toIsoDay(day),
        deliveryWindow: slot.window,
        items: [
          {
            productId: product.id,
            name: product.name,
            variant: size?.label,
            quantity: 1,
            unitPrice: price,
          },
        ],
        total: price + fee,
        deliveryFee: fee,
        discount: 0,
        anonymous: false,
        paymentMethod: random() < 0.62 ? "pix" : "card",
        paid: true,
        courier: pickup ? undefined : couriers[weighted(random, [5, 3, 1.5])],
        createdAt: placed.toISOString(),
      });
    }
  }

  // Numbered in the order they were placed, ending just before the recent ones.
  drafts.sort((a, b) => (a.createdAt ?? "").localeCompare(b.createdAt ?? ""));
  return drafts.map((draft, index) =>
    orderSchema.parse({ ...draft, number: nextNumber - drafts.length + index }),
  );
}
