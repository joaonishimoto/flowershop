import { describe, expect, it } from "vitest";

import { fold, searchAll } from "./search-index";

const order = (number: number, buyerName: string) =>
  ({ number, buyerName, recipientName: "Ana", neighborhood: "Moema" }) as never;

describe("searchAll", () => {
  const data = {
    pages: [{ href: "/painel/caixa", label: "Caixa" }],
    orders: [order(1032, "Helena Mendes"), order(1040, "Igor Souza")],
    customers: [{ id: "c1", name: "Helena Mendes", phone: "11 99999-0000" }] as never[],
    products: [{ id: "p1", name: "Peônias da Estação" }] as never[],
  };

  it("ignores accents and case", () => {
    expect(fold("Peônia ")).toBe("peonia");
    expect(searchAll("peonias", data).products).toHaveLength(1);
  });

  it("finds an order by number, with or without #", () => {
    expect(searchAll("#1032", data).orders.map((item) => item.number)).toEqual([1032]);
    expect(searchAll("1040", data).orders).toHaveLength(1);
  });

  it("needs every word", () => {
    expect(searchAll("helena mendes", data).customers).toHaveLength(1);
    expect(searchAll("helena souza", data).customers).toHaveLength(0);
  });

  it("finds pages and returns nothing for an empty query", () => {
    expect(searchAll("cai", data).pages).toHaveLength(1);
    expect(searchAll("  ", data).orders).toHaveLength(0);
  });
});
