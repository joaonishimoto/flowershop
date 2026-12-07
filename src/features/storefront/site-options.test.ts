import { describe, expect, it } from "vitest";

import { parsePreview, siteOptions, siteSections, variantOf } from "./site-options";

describe("variantOf", () => {
  it("keeps the shop's choice", () => {
    expect(variantOf("faq", "counter")).toBe("counter");
  });

  it("falls back to the first look when nothing or something unknown was chosen", () => {
    expect(variantOf("faq", undefined)).toBe("florist");
    expect(variantOf("hero", "gone")).toBe("carousel");
  });

  it("offers at least two looks per section, with unique ids", () => {
    for (const section of siteSections) {
      const ids = siteOptions[section].map((option) => option.id);
      expect(ids.length).toBeGreaterThan(1);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe("parsePreview", () => {
  it("reads one look per section from the address", () => {
    expect(parsePreview("faq:counter,hero:dark")).toEqual({ faq: "counter", hero: "dark" });
  });

  it("ignores what is not a section", () => {
    expect(parsePreview("footer:big,faq")).toEqual({});
    expect(parsePreview(null)).toEqual({});
  });
});
