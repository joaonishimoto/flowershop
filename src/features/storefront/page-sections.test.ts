import { describe, expect, it } from "vitest";

import { orderOf, pageSectionsOf } from "./page-sections";

describe("page sections", () => {
  it("starts with every fold on, in the usual order", () => {
    expect(pageSectionsOf(undefined)).toEqual({
      hidden: [],
      order: ["howItWorks", "reviews", "visit", "faq"],
    });
  });

  it("keeps the shop's order and adds the folds it never placed", () => {
    expect(orderOf({ order: ["faq", "reviews"] })).toEqual([
      "faq",
      "reviews",
      "howItWorks",
      "visit",
    ]);
  });

  it("drops folds that no longer exist", () => {
    expect(orderOf({ order: ["gone" as never, "visit"] })[0]).toBe("visit");
  });
});
