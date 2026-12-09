import { describe, expect, it } from "vitest";

import type { Order } from "@/data/schemas/order";

import { advanceLabelFor, changePercent, compareSales, nextStepFor } from "./metrics";
import { defaultMessages, fillMessage, momentFor, orderMessage } from "./messages";
import {
  byWorkOrder,
  countQueues,
  loadByWindow,
  matchesFilter,
  mostUrgent,
  parseFilters,
  toggleFilter,
} from "./order-queue";
import { choiceFor, saleChoices } from "./sale-choices";
import { driverList } from "./deliveries-screen";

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

describe("order filters", () => {
  it("reads and combines quick filters", () => {
    expect(parseFilters("hoje,entrega,nada")).toEqual(["hoje", "entrega"]);
    expect(toggleFilter(["hoje", "entrega"], "amanha")).toEqual(["entrega", "amanha"]);
    expect(toggleFilter(["hoje"], "hoje")).toEqual([]);
    expect(toggleFilter(["retirada"], "a-pagar")).toEqual(["retirada", "a-pagar"]);
  });

  it("narrows the list", () => {
    const names = (filter: Parameters<typeof matchesFilter>[1]) =>
      orders.filter((item) => matchesFilter(item, filter, now)).map((item) => item.number);
    expect(names("hoje")).toEqual([3, 5]);
    expect(names("amanha")).toEqual([4]);
    expect(names("atrasados")).toEqual([1]);
    expect(names("retirada")).toEqual([3]);
    expect(names("a-pagar")).toEqual([4]);
  });

  it("lists open orders by deadline and delivered ones last", () => {
    expect([...orders].sort(byWorkOrder).map((item) => item.number)).toEqual([1, 3, 5, 4, 2]);
  });
});

describe("ready-made messages", () => {
  it("fills in the customer, the order and the shop", () => {
    const sample = order({ number: 1042, buyerName: "Ana Martins", recipientName: "Bia" });
    expect(orderMessage("confirmed", sample, "Flor")).toBe(
      "Oi, Ana! Aqui é da Flor. Recebemos o seu pedido Nº 1042 e já vamos preparar. Entrega dia 9 de mai, 8h às 12h.",
    );
    expect(orderMessage("out", { ...sample, fulfillment: "pickup" }, "Flor")).toBe(
      "Oi, Ana! O seu pedido Nº 1042 está pronto para retirada na loja.",
    );
    expect(orderMessage("delivered", sample, "Flor", { delivered: "Chegou, {nome}!" })).toBe(
      "Chegou, Ana!",
    );
    expect(fillMessage(defaultMessages.out, {})).toContain("{nome}");
    expect(momentFor("new")).toBe("confirmed");
    expect(momentFor("ready")).toBe("out");
    expect(momentFor("delivered")).toBe("delivered");
  });
});

describe("sale choices", () => {
  const base = {
    storeId: "s1",
    description: "",
    type: "bouquet" as const,
    occasions: [],
    bestSeller: false,
    sameDayDelivery: true,
  };
  const products = [
    {
      ...base,
      id: "b",
      name: "Buquê",
      price: 10000,
      available: true,
      sizes: [
        { id: "p", label: "P", priceDelta: 0 },
        { id: "g", label: "G", priceDelta: 5000 },
      ],
    },
    { ...base, id: "x", name: "Esgotado", price: 100, available: false, sizes: [] },
  ];
  const addOns = [{ id: "w", storeId: "s1", name: "Vinho", price: 6900 }];

  it("offers each size on sale and the add-ons", () => {
    const choices = saleChoices(products, addOns);
    expect(choices.map((choice) => choice.label)).toEqual([
      "Buquê · P",
      "Buquê · G",
      "Adicional · Vinho",
    ]);
    expect(choices[1].item).toEqual({
      productId: "b",
      name: "Buquê",
      variant: "G",
      unitPrice: 15000,
    });
    expect(
      choiceFor(choices, { productId: "b", name: "Buquê", variant: "G", quantity: 2, unitPrice: 1 })
        ?.value,
    ).toBe("b|g");
  });
});

describe("driver list", () => {
  it("lists what still has to leave, by window and area, without pickups", () => {
    const text = driverList(
      [
        order({ number: 7, recipientName: "Bia", address: "Rua A, 1", neighborhood: "Moema" }),
        order({ number: 8, recipientName: "Caio", address: "Rua B, 2", neighborhood: "Centro" }),
        order({ number: 9, fulfillment: "pickup" }),
        order({ number: 10, status: "delivered" }),
      ],
      "2027-05-09",
      ["8h às 12h", "13h às 18h"],
    );
    expect(text).toBe(
      [
        "Entregas de domingo, 9 de maio",
        "",
        "*8h às 12h*",
        "1. Caio (Nº 8)",
        "   Rua B, 2, Centro",
        "2. Bia (Nº 7)",
        "   Rua A, 1, Moema",
      ].join("\n"),
    );
  });
});

describe("driver list with the courier's link", () => {
  it("adds the page where each stop is marked as delivered", () => {
    const text = driverList(
      [order({ id: "o1", number: 7, recipientName: "Bia", address: "Rua A, 1" })],
      "2027-05-09",
      ["8h às 12h"],
      (item) => `https://loja.test/entrega/amaryllis/${item.id}`,
    );
    expect(text).toContain("   Marcar entregue: https://loja.test/entrega/amaryllis/o1");
  });
});

describe("next step", () => {
  it("skips the road for an order collected at the shop", () => {
    expect(nextStepFor({ status: "ready", fulfillment: "pickup" })).toBe("delivered");
    expect(advanceLabelFor({ status: "ready", fulfillment: "pickup" })).toBe("Entregar ao cliente");
    expect(nextStepFor({ status: "ready", fulfillment: "delivery" })).toBe("out_for_delivery");
    expect(nextStepFor({ status: "delivered" })).toBeNull();
  });
});
