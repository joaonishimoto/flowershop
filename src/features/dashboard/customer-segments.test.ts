import { describe, expect, it } from "vitest";

import type { Customer } from "@/data/schemas/customer";
import type { Order } from "@/data/schemas/order";

import { customerRows } from "./customer-segments";

const today = "2026-12-07";

const customer = (id: string, dates: Customer["importantDates"] = []): Customer => ({
  id,
  storeId: "store",
  name: `Cliente ${id}`,
  phone: `(11) 90000-000${id}`,
  neighborhood: "Centro",
  importantDates: dates,
});

const order = (id: string, buyer: string, day: string, total: number): Order => ({
  id,
  storeId: "store",
  number: 1,
  status: "delivered",
  buyerName: `Cliente ${buyer}`,
  buyerPhone: `(11) 90000-000${buyer}`,
  recipientName: "Helena",
  neighborhood: "Centro",
  fulfillment: "delivery",
  source: "storefront",
  deliveryDate: day,
  deliveryWindow: "9h às 12h",
  items: [{ productId: "p", name: "Buquê", quantity: 1, unitPrice: total }],
  total,
  deliveryFee: 0,
  discount: 0,
  anonymous: false,
  paid: true,
  createdAt: `${day}T12:00:00.000Z`,
});

describe("customerRows", () => {
  const customers = [
    customer("1"),
    customer("2", [{ label: "Aniversário da mãe", month: 12, day: 20 }]),
    customer("3", [{ label: "Aniversário de casamento", month: 6, day: 1 }]),
  ];
  const orders = [
    order("a", "1", "2026-12-01", 10000),
    order("b", "1", "2026-12-05", 30000),
    order("c", "2", "2026-09-01", 50000),
  ];
  const rows = customerRows(customers, orders, today);
  const byId = (id: string) => rows.find((row) => row.customer.id === id);

  it("puts the biggest buyers first", () => {
    expect(rows.map((row) => row.customer.id)).toEqual(["2", "1", "3"]);
  });

  it("finds the last order and how long ago it was", () => {
    expect(byId("1")?.lastOrder?.id).toBe("b");
    expect(byId("1")?.daysAway).toBe(2);
    expect(byId("3")?.lastOrder).toBeNull();
    expect(byId("3")?.daysAway).toBeNull();
  });

  it("groups customers by the reason to get in touch", () => {
    expect(byId("1")?.segments).toEqual(["top"]);
    expect(byId("2")?.segments).toEqual(["once", "inactive", "date", "top"]);
    // Never bought and the date is far away: no group.
    expect(byId("3")?.segments).toEqual([]);
  });

  it("keeps the closest date even when it is far", () => {
    expect(byId("3")?.nextDate).toEqual({
      label: "Aniversário de casamento",
      date: "2027-06-01",
      daysLeft: 176,
    });
  });
});
