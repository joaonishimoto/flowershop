import { describe, expect, it } from "vitest";

import { mockProducts } from "@/data/mock/products";
import { mockAddOns } from "@/data/mock/store-config";

import { budgetRanges, countMatches, recommend, type QuizAnswers } from "./quiz";

const products = mockProducts.filter((product) => product.storeId === "store_flor_de_lis");
const addOns = mockAddOns.filter((addOn) => addOn.storeId === "store_flor_de_lis");
const answers = (partial: Partial<QuizAnswers>): QuizAnswers => ({
  occasion: "birthday",
  who: "mother",
  budget: "mid",
  style: "any",
  ...partial,
});

describe("gift quiz", () => {
  it("suggests up to four gifts for the occasion, inside the budget", () => {
    const result = recommend(answers({}), products, addOns);
    expect(result).toHaveLength(4);
    for (const item of result) {
      expect(item.product.occasions).toContain("birthday");
      expect(item.total).toBeGreaterThanOrEqual(budgetRanges.mid[0]);
      expect(item.total).toBeLessThanOrEqual(budgetRanges.mid[1]);
    }
  });

  it("only suggests funeral pieces for condolences", () => {
    const sympathy = recommend(answers({ occasion: "sympathy", budget: "top" }), products, addOns);
    expect(sympathy.length).toBeGreaterThan(0);
    for (const item of sympathy) expect(item.product.occasions).toContain("sympathy");
    expect(sympathy.every((item) => item.addOns.length === 0)).toBe(true);

    const love = recommend(answers({ occasion: "love", who: "partner" }), products, addOns);
    expect(love.map((item) => item.product.name)).not.toContain("Coroa Paz");
  });

  it("adds an extra to reach a budget no size reaches", () => {
    const result = recommend(
      answers({ occasion: "friendship", who: "friend", budget: "top" }),
      products,
      addOns,
    );
    expect(result.some((item) => item.addOns.length > 0)).toBe(true);
    for (const item of result.filter((entry) => entry.addOns.length > 0)) {
      expect(item.total).toBeGreaterThanOrEqual(budgetRanges.top[0]);
    }
  });

  it("puts the chosen style first when two gifts are otherwise alike", () => {
    const [first] = recommend(
      answers({ occasion: "love", who: "partner", style: "romantic", budget: "high" }),
      products,
      addOns,
    );
    expect(first.product.styles).toContain("romantic");
  });

  it("counts what the catalogue holds for the occasion and budget", () => {
    expect(countMatches(answers({}), products)).toBeGreaterThan(0);
    expect(countMatches(answers({ occasion: "newborn", budget: "top" }), products)).toBe(0);
  });
});
