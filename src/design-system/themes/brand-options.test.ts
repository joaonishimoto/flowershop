import { describe, expect, it } from "vitest";

import { applyBrand, palettes, toneOf } from "./brand-options";
import { amaryllisTheme } from "./amaryllis";
import { storeThemeSchema } from "./types";

describe("brand options", () => {
  it("keeps the theme when nothing was chosen", () => {
    expect(applyBrand(amaryllisTheme, undefined)).toBe(amaryllisTheme);
  });

  it("clears the page colour for a neutral page and sets it for a tone", () => {
    expect(applyBrand(amaryllisTheme, { tone: "neutral" }).paper).toBeUndefined();
    const cool = applyBrand(amaryllisTheme, { tone: "cool" });
    expect(toneOf(cool)).toBe("cool");
  });

  it("offers only valid palettes", () => {
    for (const palette of palettes) {
      expect(storeThemeSchema.safeParse(applyBrand(amaryllisTheme, palette)).success).toBe(true);
    }
  });
});
