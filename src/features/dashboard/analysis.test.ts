import { describe, expect, it } from "vitest";

import type { Order } from "@/data/schemas/order";
import { buildMockOrders } from "@/data/mock/orders";
import { commemorativeDatesBetween } from "@/lib/commemorative-dates";

import { analyze } from "./analysis";

const order = (over: Partial<Order>): Order => ({
  id: "o1",
  storeId: "s1",
  number: 1,
  status: "delivered",
  buyerName: "Ana",
  buyerPhone: "11 90000-0001",
  recipientName: "Bia",
  neighborhood: "Moema",
  deliveryDate: "2027-05-09",
  deliveryWindow: "8h às 12h",
  fulfillment: "delivery",
  items: [{ productId: "p", name: "Buquê", quantity: 1, unitPrice: 10000 }],
  total: 10000,
  anonymous: false,
  ...over,
});

describe("analysis", () => {
  const today = "2027-05-10";
  const orders = [
    order({ id: "a", createdAt: "2027-05-08T13:00:00.000Z", courier: "Carlos" }),
    order({ id: "b", createdAt: "2027-05-09T13:00:00.000Z", total: 30000, courier: "Carlos" }),
    order({
      id: "c",
      buyerName: "Caio",
      buyerPhone: "11 90000-0002",
      createdAt: "2027-05-09T14:00:00.000Z",
      fulfillment: "pickup",
      neighborhood: "Retirada na loja",
      source: "whatsapp",
    }),
    order({
      id: "x",
      createdAt: "2027-05-09T15:00:00.000Z",
      cancelled: { at: "2027-05-09T16:00:00.000Z", reason: "-" },
    }),
    // Before the period: makes Ana a returning customer.
    order({ id: "old", createdAt: "2027-02-01T13:00:00.000Z", deliveryDate: "2027-02-01" }),
  ];
  const result = analyze(orders, today, "30");

  it("adds up the period and leaves cancelled orders out", () => {
    expect(result.current.orders).toBe(3);
    expect(result.current.revenue).toBe(50000);
    expect(result.current.returning).toBeCloseTo(2 / 3);
    expect(result.grain).toBe("day");
  });

  it("ranks customers, couriers and neighbourhoods", () => {
    expect(result.customers[0]).toMatchObject({ label: "Ana", orders: 2, revenue: 40000 });
    expect(result.couriers).toEqual([
      { key: "Carlos", label: "Carlos", orders: 2, revenue: 40000 },
    ]);
    expect(result.neighborhoods.map((row) => row.label)).toEqual(["Moema"]);
    expect(result.fulfillment).toEqual({ deliveries: 2, pickups: 1 });
    expect(result.channels.whatsapp.orders).toBe(1);
  });

  it("names the days before a commemorative date", () => {
    expect(result.peakDays[0]).toMatchObject({ day: "2027-05-09", occasion: "Dia das Mães" });
    expect(result.occasions[0]?.name).toBe("Dia das Mães");
  });

  it("cuts a year into months", () => {
    const year = analyze(
      buildMockOrders("store_amaryllis", new Date(2026, 11, 9, 13)),
      "2026-12-09",
      "365",
    );
    expect(year.grain).toBe("month");
    expect(year.buckets).toHaveLength(13);
    const may = year.buckets.find((bucket) => bucket.from.startsWith("2026-05"));
    const july = year.buckets.find((bucket) => bucket.from.startsWith("2026-07"));
    expect(may!.revenue).toBeGreaterThan(july!.revenue);
  });

  it("lists commemorative dates between two days", () => {
    expect(commemorativeDatesBetween("2026-05-01", "2026-06-30").map((date) => date.name)).toEqual([
      "Dia das Mães",
      "Dia dos Namorados",
    ]);
  });
});
