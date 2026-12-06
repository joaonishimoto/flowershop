import { describe, expect, it } from "vitest";

import type { Order } from "@/data/schemas/order";

import { changePercent, compareSales } from "./metrics";
import { countQueues, loadByWindow, mostUrgent } from "./order-queue";

const order = (over: Partial<Order>): Order => ({
  id: `o${over.number ?? 1}`,
  storeId: "s1",
  number: 1,
  status: "new",
  buyerName: "Ana",
  recipientName: "Bia",
  neighborhood: "Centro",
  deliveryDate: "2027-05-09",
  deliveryWindow: "8h às 12h",
  items: [{ productId: "p", name: "Buquê", quantity: 1, unitPrice: 10000 }],
  total: 10000,
  anonymous: false,
  paid: true,
  ...over,
});

const now = new Date(2027, 4, 9, 12, 30);
const orders = [
  order({ number: 1, status: "in_production" }),
  order({ number: 2, status: "delivered" }),
  order({ number: 3, deliveryWindow: "13h às 18h", status: "ready", fulfillment: "pickup" }),
  order({ number: 4, deliveryDate: "2027-05-10", paid: false }),
  order({ number: 5, deliveryWindow: "13h às 18h" }),
];

describe("order queues", () => {
  it("counts what asks for action", () => {
    expect(countQueues(orders, now, "2027-05-09")).toEqual({
      novos: 2,
      atrasados: 1,
      "produzir-hoje": 2,
      prontos: 1,
      "a-pagar": 1,
    });
  });

  it("finds the order to look at first", () => {
    expect(mostUrgent(orders)?.number).toBe(1);
    expect(mostUrgent([order({ status: "delivered" })])).toBeNull();
  });

  it("splits the day by delivery window", () => {
    expect(loadByWindow(orders, "2027-05-09", ["8h às 12h", "13h às 18h", "18h às 21h"])).toEqual([
      { window: "8h às 12h", total: 2, done: 1, pickups: 0 },
      { window: "13h às 18h", total: 2, done: 1, pickups: 1 },
    ]);
  });
});

describe("sales comparison", () => {
  it("compares with the period just before", () => {
    const sales = compareSales(
      [
        order({ createdAt: new Date(2027, 4, 9, 9).toISOString(), total: 30000 }),
        order({ createdAt: new Date(2027, 4, 8, 9).toISOString(), total: 20000 }),
        order({ createdAt: new Date(2027, 4, 1, 9).toISOString(), total: 10000 }),
      ],
      "2027-05-09",
    );
    expect(sales.today.total).toBe(30000);
    expect(sales.yesterday.total).toBe(20000);
    expect(sales.week).toMatchObject({ total: 50000, count: 2 });
    expect(sales.previousWeek).toMatchObject({ total: 10000, count: 1 });
    expect(sales.averageTicket).toBe(25000);
    expect(changePercent(sales.today.total, sales.yesterday.total)).toBe(50);
    expect(changePercent(100, 0)).toBeNull();
  });
});
