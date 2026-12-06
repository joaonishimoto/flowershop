import type { CSSProperties } from "react";

import { contrastRatio, ensureContrast, mix, readableInk } from "./color";
import type { RadiusOption, StoreTheme } from "./types";

/**
 * Reference surfaces the derived colours must stay readable on. They mirror
 * --p-neutral-0, --p-neutral-900 and --p-neutral-950 in primitives.css;
 * tokens.test.ts fails if the two ever drift apart.
 */
export const REFERENCE = {
  lightSurface: "#ffffff",
  darkSurface: "#1b1b19",
  lightInk: "#ffffff",
  darkInk: "#111110",
} as const;

const AA_TEXT = 4.5;
/** Brand text also sits on the brand's own light tint (--s-color-brand-subtle). */
const SUBTLE_TINT = 0.1;
/** The tint is mixed in CSS in another colour space, so leave a small margin. */
const AA_ON_TINT = AA_TEXT + 0.3;

const RADIUS_TOKEN: Record<RadiusOption, string> = {
  sharp: "var(--p-radius-xs)",
  soft: "var(--p-radius-md)",
  round: "var(--p-radius-xl)",
};

export type ThemeVariables = Record<`--theme-${string}`, string>;

function deriveColor(name: "brand" | "accent", color: string): ThemeVariables {
  const { lightSurface, darkSurface, lightInk, darkInk } = REFERENCE;

  // Dark mode: lighten until the colour reads as text on a dark surface.
  const darkTint = mix(darkSurface, color, SUBTLE_TINT * 2);
  const onDarkSurface = ensureContrast(color, darkTint, AA_ON_TINT, lightInk);

  const variables: ThemeVariables = {
    [`--theme-${name}`]: color,
    [`--theme-on-${name}`]: readableInk(color, lightInk, darkInk),
    [`--theme-${name}-dark`]: onDarkSurface,
    [`--theme-on-${name}-dark`]: readableInk(onDarkSurface, lightInk, darkInk),
  };

  if (name === "accent") {
    // Solid highlights (counters, seasonal badges) always carry light text,
    // so the fill is darkened until that text reads on it.
    variables["--theme-accent-solid"] = ensureContrast(color, lightInk, AA_TEXT, darkInk);
  }

  if (name === "brand") {
    // Light mode: darken until the colour reads as text on a light surface
    // and on its own tint, which is the darker of the two backgrounds.
    const tint = mix(lightSurface, color, SUBTLE_TINT);
    variables["--theme-brand-text"] = ensureContrast(color, tint, AA_ON_TINT, darkInk);
  }
  return variables;
}

/** Turns a store theme into the --theme-* inputs read by the semantic layer. */
export function deriveThemeVariables(theme: StoreTheme): ThemeVariables {
  return {
    ...deriveColor("brand", theme.brand),
    ...deriveColor("accent", theme.accent),
    "--theme-font-heading": theme.headingFont,
    "--theme-radius": RADIUS_TOKEN[theme.radius],
  };
}

export function themeStyle(theme: StoreTheme): CSSProperties {
  return deriveThemeVariables(theme) as CSSProperties;
}

/** Lowest text contrast a theme produces, used by tests to enforce AA. */
export function worstTextContrast(theme: StoreTheme): number {
  const v = deriveThemeVariables(theme);
  return Math.min(
    contrastRatio(v["--theme-on-brand"], v["--theme-brand"]),
    contrastRatio(v["--theme-on-brand-dark"], v["--theme-brand-dark"]),
    contrastRatio(v["--theme-brand-text"], REFERENCE.lightSurface),
    contrastRatio(
      v["--theme-brand-text"],
      mix(REFERENCE.lightSurface, v["--theme-brand"], SUBTLE_TINT),
    ),
    contrastRatio(
      v["--theme-brand-dark"],
      mix(REFERENCE.darkSurface, v["--theme-brand-dark"], SUBTLE_TINT),
    ),
    contrastRatio(v["--theme-brand-dark"], REFERENCE.darkSurface),
    contrastRatio(v["--theme-on-accent"], v["--theme-accent"]),
    contrastRatio(REFERENCE.lightInk, v["--theme-accent-solid"]),
    contrastRatio(v["--theme-on-accent-dark"], v["--theme-accent-dark"]),
  );
}
