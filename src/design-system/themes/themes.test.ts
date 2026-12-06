import { describe, expect, it } from "vitest";

import { contrastRatio, ensureContrast, mix } from "./color";
import { deriveThemeVariables, worstTextContrast } from "./derive";
import { getTheme, themes } from "./index";
import { storeThemeSchema } from "./types";

describe("colour maths", () => {
  it("computes WCAG contrast", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#777777")).toBe(1);
  });

  it("mixes two colours", () => {
    expect(mix("#000000", "#ffffff", 0.5)).toBe("#808080");
  });

  it("leaves a colour alone when it already has enough contrast", () => {
    expect(ensureContrast("#111111", "#ffffff", 4.5, "#000000")).toBe("#111111");
  });
});

describe.each(themes)("theme $id", (theme) => {
  it("keeps every derived text pairing at AA (4.5:1) in both modes", () => {
    expect(worstTextContrast(theme)).toBeGreaterThanOrEqual(4.5);
  });

  it("only emits --theme-* inputs", () => {
    for (const name of Object.keys(deriveThemeVariables(theme))) {
      expect(name).toMatch(/^--theme-/);
    }
  });
});

describe("theme validation", () => {
  it("rejects colours that are not 6-digit hex", () => {
    const result = storeThemeSchema.safeParse({ ...themes[0], brand: "red" });
    expect(result.success).toBe(false);
  });
});

describe("button text", () => {
  it("is white on mid-tone brands and dark on very light ones", () => {
    const platform = getTheme("platform");
    const aurora = getTheme("jardim-aurora");
    expect(deriveThemeVariables(platform)["--theme-on-brand"]).toBe("#ffffff");
    expect(deriveThemeVariables(aurora)["--theme-on-brand"]).not.toBe("#ffffff");
    expect(deriveThemeVariables(aurora)["--theme-brand"]).toBe(aurora.brand);
  });
});
