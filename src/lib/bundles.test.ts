import { describe, expect, it } from "vitest";

import type { Product } from "@/data/schemas/product";
import type { AddOn } from "@/data/schemas/store-config";

import {
  bundleChoices,
  bundleChoiceValue,
  bundleContents,
  bundleSummary,
  parseBundleChoice,
  withBundlePrices,
} from "./bundles";

const base: Omit<Product, "id" | "name" | "price" | "sizes"> = {
  storeId: "s1",
  description: "",
  type: "bouquet",
  occasions: [],
  bestSeller: false,
  sameDayDelivery: true,
  available: true,
};

const bouquet: Product = {
  ...base,
  id: "bouquet",
  name: "Buquê",
  price: 14900,
  sizes: [
    { id: "p", label: "P", detail: "12 rosas", priceDelta: 0 },
    { id: "m", label: "M", detail: "18 rosas", priceDelta: 4000 },
  ],
};
const wine: AddOn = {
  id: "wine",
  storeId: "s1",
  name: "Vinho tinto 750 ml",
  shortName: "Vinho",
  price: 6900,
};
const kit: Product = {
  ...base,
  id: "kit",
  name: "Kit",
  price: 22900,
  sizes: [],
  bundleItems: [
    { source: "product", refId: "bouquet", sizeId: "m", quantity: 1 },
    { source: "addOn", refId: "wine", quantity: 2 },
  ],
};
const products = [bouquet, kit];

describe("packages", () => {
  it("is null for a product that is not a package", () => {
    expect(bundleContents(bouquet, products, [wine])).toBeNull();
  });

  it("sums the items at their size and quantity and works out the saving", () => {
    const contents = bundleContents(kit, products, [wine]);
    expect(contents?.lines.map((line) => [line.name, line.detail, line.total])).toEqual([
      ["Buquê", "M · 18 rosas", 18900],
      ["Vinho", undefined, 13800],
    ]);
    expect(contents).toMatchObject({ sum: 32700, saving: 9800, savingPercent: 30 });
    expect(contents && bundleSummary(contents)).toBe("Buquê + 2× Vinho");
  });

  it("leaves out items the store no longer sells, and packages inside packages", () => {
    const odd = {
      ...kit,
      bundleItems: [
        { source: "product", refId: "gone", quantity: 1 },
        { source: "product", refId: "kit", quantity: 1 },
        { source: "addOn", refId: "wine", quantity: 1 },
      ],
    } satisfies Product;
    expect(bundleContents(odd, products, [wine])?.lines.map((line) => line.name)).toEqual([
      "Vinho",
    ]);
  });

  it("never reports a negative saving", () => {
    const dear = { ...kit, price: 99900 };
    expect(bundleContents(dear, products, [wine])).toMatchObject({ saving: 0, savingPercent: 0 });
  });

  it("gives packages the sum of their items as the price to compare with", () => {
    const [plain, packed] = withBundlePrices(products, [wine]);
    expect(plain?.compareAtPrice).toBeUndefined();
    expect(packed?.compareAtPrice).toBe(32700);
    const [, dear] = withBundlePrices([bouquet, { ...kit, price: 40000 }], [wine]);
    expect(dear?.compareAtPrice).toBeUndefined();
  });
});

describe("bundleChoices", () => {
  it("offers each size of each product and every add-on, never a package or the product itself", () => {
    const choices = bundleChoices([bouquet, kit], [wine], "other");
    expect(choices.map((choice) => choice.label)).toEqual([
      "Buquê · P",
      "Buquê · M",
      "Adicional · Vinho tinto 750 ml",
    ]);
    expect(choices[1]?.price).toBe(18900);
    expect(bundleChoices([bouquet], [], "bouquet")).toEqual([]);
  });

  it("goes to a package item and back", () => {
    const [first] = bundleChoices([bouquet], [wine]);
    expect(parseBundleChoice(first?.value ?? "", 2)).toEqual({
      source: "product",
      refId: "bouquet",
      sizeId: "p",
      quantity: 2,
    });
    expect(bundleChoiceValue({ source: "addOn", refId: "wine" })).toBe("addOn|wine|");
    expect(parseBundleChoice("", 1)).toBeNull();
  });
});
