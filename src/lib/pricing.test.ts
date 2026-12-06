import { describe, expect, it } from "vitest";

import type { Product } from "@/data/schemas/product";
import type { AddOn } from "@/data/schemas/store-config";

import { buildDeliveryDays } from "./delivery-days";
import { deliveryFeeFor, lineKey, priceLines, totals } from "./pricing";

const product: Product = {
  id: "p1",
  storeId: "s1",
  name: "Buquê",
  description: "",
  type: "bouquet",
  occasions: [],
  price: 10000,
  sizes: [
    { id: "p", label: "Pequeno", priceDelta: 0 },
    { id: "g", label: "Grande", priceDelta: 5000 },
  ],
  bestSeller: false,
  sameDayDelivery: true,
  available: true,
};
const addOns: AddOn[] = [{ id: "a1", storeId: "s1", name: "Bombons", price: 2000 }];

describe("pricing", () => {
  it("adds size and extras to the unit price", () => {
    const [line] = priceLines(
      [{ productId: "p1", sizeId: "g", addOnIds: ["a1"], quantity: 2 }],
      [product],
      addOns,
    );
    expect(line.unitPrice).toBe(17000);
    expect(line.total).toBe(34000);
    expect(line.variant).toBe("Grande · Bombons");
  });

  it("drops lines whose product left the catalogue", () => {
    expect(
      priceLines([{ productId: "gone", sizeId: null, addOnIds: [], quantity: 1 }], [product], []),
    ).toEqual([]);
  });

  it("applies the coupon to products only", () => {
    const lines = priceLines(
      [{ productId: "p1", sizeId: "p", addOnIds: [], quantity: 1 }],
      [product],
      [],
    );
    expect(totals(lines, 1500, { code: "X", percent: 10 })).toEqual({
      subtotal: 10000,
      discount: 1000,
      deliveryFee: 1500,
      total: 10500,
    });
  });

  it("gives the same key regardless of the order of the extras", () => {
    expect(lineKey({ productId: "p", sizeId: "m", addOnIds: ["b", "a"] })).toBe(
      lineKey({ productId: "p", sizeId: "m", addOnIds: ["a", "b"] }),
    );
  });
});

describe("delivery days", () => {
  const rules = { sameDayCutoffHour: 14, closedWeekdays: [0], daysAhead: 7 };

  it("allows today before the cutoff", () => {
    // Wednesday 5 May 2027, 10:00
    const days = buildDeliveryDays(new Date(2027, 4, 5, 10), rules);
    expect(days[0]).toEqual({ date: "2027-05-05", available: true });
  });

  it("blocks today after the cutoff and blocks closed weekdays", () => {
    const days = buildDeliveryDays(new Date(2027, 4, 5, 15), rules);
    expect(days[0].available).toBe(false);
    expect(days.find((day) => day.date === "2027-05-09")?.available).toBe(false); // Sunday
    expect(days).toHaveLength(7);
  });
});

describe("delivery fee", () => {
  const south = { id: "sul", name: "Zona Sul", fee: 1500 };
  const north = { id: "norte", name: "Zona Norte", fee: 2500 };
  const free = { minSubtotal: 20000, neighborhoodIds: ["sul"], areaLabel: "na Zona Sul" };

  it("is unknown until an area is chosen", () => {
    expect(deliveryFeeFor(30000, null, free)).toBeNull();
  });

  it("is waived from the minimum on, only in the listed areas", () => {
    expect(deliveryFeeFor(19999, south, free)).toBe(1500);
    expect(deliveryFeeFor(20000, south, free)).toBe(0);
    expect(deliveryFeeFor(20000, north, free)).toBe(2500);
  });

  it("is the area fee when the store has no free delivery", () => {
    expect(deliveryFeeFor(50000, south, undefined)).toBe(1500);
  });
});
