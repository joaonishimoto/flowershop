import { describe, expect, it } from "vitest";

import type { CashEntry } from "@/data/schemas/cash";
import type { Order } from "@/data/schemas/order";
import { changeOf, niceCeiling } from "@/design-system/components/chart";

import { cashTotals, entriesCsv, financePeriod, orderEntries, unpaidOrders } from "./finance";

const order = (over: Partial<Order>): Order => ({
  id: "o1",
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
  ...over,
});
const at = (day: string, hour = 10) =>
  new Date(`${day}T${String(hour).padStart(2, "0")}:00:00`).toISOString();
const entry = (over: Partial<CashEntry>): CashEntry => ({
  id: "e1",
  storeId: "s1",
  kind: "in",
  description: "Venda no balcão",
  amount: 5000,
  method: "cash",
  createdAt: at("2027-05-09"),
  ...over,
});

describe("register", () => {
  it("takes in orders paid on the opening day or after, marked or placed", () => {
    const orders = [
      order({ id: "a", createdAt: at("2027-05-09", 7) }),
      order({ id: "b", createdAt: at("2027-05-08") }),
      order({ id: "c", createdAt: at("2027-05-07") }),
      order({ id: "d", createdAt: at("2027-05-09"), paid: false }),
    ];
    const paidTimes = { c: at("2027-05-09", 11) };
    const ids = orderEntries(orders, paidTimes, "s1", at("2027-05-09", 9)).map((e) => e.id);
    expect(ids).toEqual(["order-a", "order-c"]);
  });

  it("splits totals by direction and counts the drawer's cash apart", () => {
    const totals = cashTotals([
      entry({ amount: 5000 }),
      entry({ id: "2", kind: "out", amount: 2000 }),
      entry({ id: "3", method: "pix", amount: 9000 }),
    ]);
    expect(totals).toMatchObject({ in: 14000, out: 2000, inCash: 5000, outCash: 2000 });
    expect(totals.net).toEqual({ pix: 9000, card: 0, cash: 3000 });
  });

  it("lists unpaid orders, the nearest delivery first", () => {
    const list = unpaidOrders([
      order({ id: "x", paid: false, deliveryDate: "2027-05-12" }),
      order({ id: "y", paid: true }),
      order({ id: "z", paid: false, deliveryDate: "2027-05-10" }),
    ]);
    expect(list.map((o) => o.id)).toEqual(["z", "x"]);
  });

  it("writes the lines as a sheet with signed amounts", () => {
    const csv = entriesCsv([entry({ kind: "out", amount: 1250, description: "Fitas" })]);
    expect(csv.split("\r\n")[1]).toContain('"Saída";"Fitas";"Dinheiro";"-12,50"');
  });
});

describe("finance period", () => {
  const orders = [
    order({ id: "1", createdAt: at("2027-05-09"), total: 20000, paymentMethod: "card" }),
    order({ id: "2", createdAt: at("2027-05-08"), total: 10000 }),
    order({ id: "3", createdAt: at("2027-05-02"), total: 6000 }),
    order({ id: "4", createdAt: at("2027-05-09"), total: 99999, paid: false }),
  ];
  const entries = [
    entry({ amount: 3000 }),
    entry({ id: "o", kind: "out", amount: 4000, description: "Compra de flores" }),
  ];
  const period = financePeriod(orders, entries, "2027-05-09", 7);

  it("adds paid orders and counter sales, minus what went out", () => {
    expect(period.current).toEqual({
      received: 33000,
      spent: 4000,
      result: 29000,
      orders: 2,
      ticket: 15000,
    });
    expect(period.previous.received).toBe(6000);
    expect(period.days).toHaveLength(7);
    expect(period.days.at(-1)).toEqual({ day: "2027-05-09", received: 23000, spent: 4000 });
  });

  it("splits by method and ranks products and expenses", () => {
    expect(period.byMethod).toEqual({ pix: 10000, card: 20000, cash: 3000 });
    expect(period.topProducts[0]).toEqual({ label: "Buquê", total: 20000, count: 2 });
    expect(period.expenses).toEqual([{ label: "Compra de flores", total: 4000, count: 1 }]);
  });
});

describe("chart helpers", () => {
  it("rounds an axis up to a clean step", () => {
    expect(niceCeiling(0)).toBe(1);
    expect(niceCeiling(23000)).toBe(40000);
    expect(niceCeiling(1700)).toBe(2000);
  });

  it("describes a change against the period before", () => {
    expect(changeOf(150, 100)).toEqual({ text: "+50%", trend: "up" });
    expect(changeOf(50, 100)).toEqual({ text: "-50%", trend: "down" });
    expect(changeOf(0, 0)).toBeNull();
    expect(changeOf(10, 0)).toEqual({ text: "novo", trend: "up" });
  });
});
