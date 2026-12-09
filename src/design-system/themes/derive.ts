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

/** Below this contrast with white, a colour is too light to carry white text without losing its hue. */
const WHITE_TEXT_FLOOR = 2;

function deriveAccent(color: string, darkestSurface: string): ThemeVariables {
  const { darkSurface, lightInk, darkInk } = REFERENCE;
  const lightTint = mix(darkestSurface, color, SUBTLE_TINT);
  const darkTint = mix(darkSurface, color, SUBTLE_TINT * 2);
  const onDarkSurface = ensureContrast(color, darkTint, AA_ON_TINT, lightInk);

  return {
    "--theme-accent": color,
    // Accent as text, on light surfaces and on its own light tint.
    "--theme-accent-text": ensureContrast(color, lightTint, AA_ON_TINT, darkInk),
    "--theme-on-accent": readableInk(color, lightInk, darkInk),
    "--theme-accent-dark": onDarkSurface,
    "--theme-on-accent-dark": readableInk(onDarkSurface, lightInk, darkInk),
    // Solid highlights (counters, seasonal badges) always carry light text,
    // so the fill is darkened until that text reads on it.
    "--theme-accent-solid": ensureContrast(color, lightInk, AA_TEXT, darkInk),
  };
}

/** The system body font, used by every theme that does not bring its own. */
const DEFAULT_BODY_FONT = "var(--font-inter), ui-sans-serif, system-ui, sans-serif";

/** How much darker than the linen a hairline is. */
const BORDER_ON_LINEN = 0.1;
/** Cards sit a little lighter than the page, halfway to white. */
const CARD_ON_PAPER = 0.6;
/** Without a linen of its own, a theme gets one a touch darker than its paper. */
const LINEN_FROM_PAPER = 0.05;

function linenOf(theme: StoreTheme): string | undefined {
  if (!theme.paper) return undefined;
  return theme.linen ?? mix(theme.paper, REFERENCE.darkInk, LINEN_FROM_PAPER);
}

/** Light-mode surfaces. Dark mode keeps the neutral surfaces in every store. */
function deriveSurfaces(theme: StoreTheme): ThemeVariables {
  const linen = linenOf(theme);
  if (!theme.paper || !linen) {
    return {
      "--theme-bg": "var(--p-neutral-50)",
      "--theme-surface": "var(--p-neutral-0)",
      "--theme-surface-sunken": "var(--p-neutral-100)",
      "--theme-border": "var(--p-neutral-200)",
    };
  }
  return {
    "--theme-bg": theme.paper,
    "--theme-surface": mix(theme.paper, REFERENCE.lightSurface, CARD_ON_PAPER),
    "--theme-surface-sunken": linen,
    "--theme-border": mix(linen, REFERENCE.darkInk, BORDER_ON_LINEN),
  };
}

function deriveBrand(color: string, darkestSurface: string): ThemeVariables {
  const { darkSurface, lightInk, darkInk } = REFERENCE;
  const lightSurface = darkestSurface;

  // Buttons carry white text. The fill is darkened just enough for that text
  // to read. Very light brands (a yellow, say) keep their colour and take
  // dark text instead, because darkening them that far would turn them brown.
  const takesWhiteText = contrastRatio(lightInk, color) >= WHITE_TEXT_FLOOR;
  const fill = takesWhiteText ? ensureContrast(color, lightInk, AA_TEXT, darkInk) : color;
  const onFill = takesWhiteText ? lightInk : readableInk(color, lightInk, darkInk);

  // Brand as text: darkened for light surfaces (and for its own light tint,
  // the darker of the two), lightened for dark ones.
  const tint = mix(lightSurface, fill, SUBTLE_TINT);
  const darkTint = mix(darkSurface, color, SUBTLE_TINT * 2);

  return {
    "--theme-brand": fill,
    "--theme-on-brand": onFill,
    "--theme-brand-text": ensureContrast(color, tint, AA_ON_TINT, darkInk),
    "--theme-brand-text-dark": ensureContrast(color, darkTint, AA_ON_TINT, lightInk),
  };
}

/** Turns a store theme into the --theme-* inputs read by the semantic layer. */
export function deriveThemeVariables(theme: StoreTheme): ThemeVariables {
  return {
    // Brand text must read on the darkest light surface it can sit on.
    ...deriveBrand(theme.brand, linenOf(theme) ?? REFERENCE.lightSurface),
    ...deriveAccent(theme.accent, linenOf(theme) ?? REFERENCE.lightSurface),
    ...deriveSurfaces(theme),
    "--theme-font-heading": theme.headingFont,
    "--theme-font-body": theme.bodyFont ?? DEFAULT_BODY_FONT,
    "--theme-radius": RADIUS_TOKEN[theme.radius],
    // Pills and round buttons: fully round, unless the store chose straight corners.
    "--theme-pill-radius": theme.radius === "sharp" ? RADIUS_TOKEN.sharp : "var(--p-radius-full)",
    "--theme-button-radius":
      theme.buttonShape === "pill" ? "var(--p-radius-full)" : RADIUS_TOKEN[theme.radius],
  };
}

export function themeStyle(theme: StoreTheme): CSSProperties {
  return deriveThemeVariables(theme) as CSSProperties;
}

/** Lowest text contrast a theme produces, used by tests to enforce AA. */
export function worstTextContrast(theme: StoreTheme): number {
  const v = deriveThemeVariables(theme);
  const linen = linenOf(theme) ?? REFERENCE.lightSurface;
  return Math.min(
    contrastRatio(v["--theme-brand-text"], linen),
    contrastRatio(v["--theme-brand-text"], mix(linen, v["--theme-brand"], SUBTLE_TINT)),
    contrastRatio(v["--theme-on-brand"], v["--theme-brand"]),
    contrastRatio(v["--theme-brand-text"], REFERENCE.lightSurface),
    contrastRatio(
      v["--theme-brand-text"],
      mix(REFERENCE.lightSurface, v["--theme-brand"], SUBTLE_TINT),
    ),
    contrastRatio(
      v["--theme-brand-text-dark"],
      mix(REFERENCE.darkSurface, v["--theme-brand"], SUBTLE_TINT),
    ),
    contrastRatio(v["--theme-brand-text-dark"], REFERENCE.darkSurface),
    contrastRatio(v["--theme-on-accent"], v["--theme-accent"]),
    contrastRatio(v["--theme-accent-text"], linen),
    contrastRatio(REFERENCE.lightInk, v["--theme-accent-solid"]),
    contrastRatio(v["--theme-on-accent-dark"], v["--theme-accent-dark"]),
  );
}
