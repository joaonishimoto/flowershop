import { describe, expect, it } from "vitest";

import { buildMockOrders } from "@/data/mock/orders";
import type { Order } from "@/data/schemas/order";
import { daysBetween, nextYearly, upcomingCommemorativeDates } from "@/lib/commemorative-dates";
import { formatPriceInput, parsePrice } from "@/lib/format";

import {
  nextStatus,
  ordersCsv,
  previousMonth,
  salesByDay,
  topProductsOf,
  shiftDay,
  summarize,
  summarizeMonth,
} from "./metrics";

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

describe("dashboard metrics", () => {
  it("shifts days across months", () => {
    expect(shiftDay("2027-03-01", -1)).toBe("2027-02-28");
    expect(shiftDay("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("sums sales by the day the order was placed", () => {
    const orders = [
      order({ id: "a", deliveryDate: "2027-05-09", total: 10000 }),
      order({ id: "b", deliveryDate: "2027-05-09", total: 5000 }),
      order({ id: "c", deliveryDate: "2027-05-07", total: 2000 }),
    ];
    const week = salesByDay(orders, "2027-05-09", 7);
    expect(week).toHaveLength(7);
    expect(week[6]).toEqual({ day: "2027-05-09", total: 15000, count: 2 });
    expect(week[4].total).toBe(2000);
  });

  it("summarises the week and what is due today", () => {
    const summary = summarize(
      [
        order({ id: "a", total: 10000 }),
        order({ id: "b", total: 5000, status: "delivered" }),
        order({ id: "c", total: 3000, deliveryDate: "2027-05-08", status: "ready" }),
      ],
      "2027-05-09",
    );
    expect(summary.weekTotal).toBe(18000);
    expect(summary.averageTicket).toBe(6000);
    expect(summary.dueToday).toBe(1);
    expect(summary.byStatus.ready).toBe(1);
    expect(summarize([], "2027-05-09").averageTicket).toBe(0);
  });

  it("walks the order steps", () => {
    expect(nextStatus("new")).toBe("in_production");
    expect(nextStatus("delivered")).toBeNull();
  });

  it("builds sample orders that never start in the future", () => {
    const now = new Date(2027, 4, 9, 7, 0);
    const orders = buildMockOrders("store_amaryllis", now);
    expect(orders.length).toBeGreaterThan(20);
    expect(orders.every((item) => new Date(item.createdAt ?? 0) <= now)).toBe(true);
    expect(orders.some((item) => item.deliveryDate === "2027-05-09")).toBe(true);
  });
});

describe("dates and prices", () => {
  it("finds the next commemorative dates", () => {
    const [first, second] = upcomingCommemorativeDates("2026-12-06", 2);
    expect(first).toEqual({ name: "Natal", date: "2026-12-25", daysLeft: 19 });
    expect(second.name).toBe("Dia da Mulher");
    expect(upcomingCommemorativeDates("2027-05-01", 1)[0]).toMatchObject({
      name: "Dia das Mães",
      date: "2027-05-09",
    });
  });

  it("repeats yearly dates", () => {
    expect(nextYearly("2026-12-06", 12, 18)).toBe("2026-12-18");
    expect(nextYearly("2026-12-06", 3, 14)).toBe("2027-03-14");
    expect(daysBetween("2026-12-06", "2026-12-06")).toBe(0);
  });

  it("reads prices typed by a person", () => {
    expect(parsePrice("129,90")).toBe(12990);
    expect(parsePrice("R$ 1.250")).toBe(125000);
    expect(parsePrice("abc")).toBeNull();
    expect(formatPriceInput(12990)).toBe("129,90");
  });
});

describe("month summary", () => {
  const orders = [
    order({ id: "a", number: 1, deliveryDate: "2027-05-03", total: 10000, paymentMethod: "pix" }),
    order({
      id: "b",
      number: 2,
      deliveryDate: "2027-05-20",
      total: 25000,
      paymentMethod: "cash",
      deliveryFee: 1500,
      discount: 500,
    }),
    order({ id: "c", number: 3, deliveryDate: "2027-05-21", total: 8000, paid: false }),
    order({ id: "d", number: 4, deliveryDate: "2027-04-30", total: 99900 }),
  ];

  it("adds what was received by payment method and leaves out other months", () => {
    const summary = summarizeMonth(orders, "2027-05");
    expect(summary.count).toBe(3);
    expect(summary.total).toBe(35000);
    expect(summary.byMethod).toEqual({ pix: 10000, card: 0, cash: 25000 });
    expect(summary.pending).toBe(8000);
    expect(summary.deliveryFees).toBe(1500);
    expect(summary.discounts).toBe(500);
  });

  it("steps back a month across the year", () => {
    expect(previousMonth("2027-01")).toBe("2026-12");
    expect(previousMonth("2027-05")).toBe("2027-04");
  });

  it("writes a sheet with quoted cells and decimal commas", () => {
    const [header, first] = ordersCsv([
      order({ buyerName: 'Ana "Flor"', total: 12350, deliveryDate: "2027-05-03" }),
    ]).split("\r\n");
    expect(header).toContain('"Pedido";"Data";"Cliente"');
    expect(first).toContain('"Ana ""Flor"""');
    expect(first).toContain('"03/05/2027"');
    expect(first?.endsWith('"123,50"')).toBe(true);
  });
});

describe("topProductsOf", () => {
  const sale = (id: string, day: string, items: [string, number, number][], cancelled = false) =>
    ({
      id,
      createdAt: `${day}T12:00:00.000Z`,
      deliveryDate: day,
      items: items.map(([productId, quantity, unitPrice]) => ({
        productId,
        name: productId,
        quantity,
        unitPrice,
      })),
      cancelled: cancelled ? { at: `${day}T13:00:00.000Z`, reason: "x" } : undefined,
    }) as never;

  it("ranks by units in the window and leaves out cancelled and older orders", () => {
    const orders = [
      sale("a", "2026-12-09", [["rosa", 2, 100]]),
      sale("b", "2026-12-08", [
        ["lirio", 3, 50],
        ["rosa", 1, 100],
      ]),
      sale("c", "2026-12-08", [["orquidea", 9, 10]], true),
      sale("d", "2026-11-01", [["orquidea", 9, 10]]),
    ];
    expect(topProductsOf(orders, "2026-12-09", 7)).toEqual(
      [
        { name: "lirio", productId: "lirio", count: 3, total: 150 },
        { name: "rosa", productId: "rosa", count: 3, total: 300 },
      ].reverse(),
    );
  });
});
