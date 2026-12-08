import type { StoreTheme } from "./types";

/**
 * What a shop can pick for its own look in Configurações › Marca. Every
 * choice maps to a theme field; the system derives hover, tints, readable text
 * and dark mode from them.
 */
export type FontChoice = { name: string; value: string; kind: "serif" | "sans" };

const serif = "'Iowan Old Style', 'Palatino Linotype', Georgia, serif";
const sans = "ui-sans-serif, system-ui, sans-serif";

export const headingFonts: readonly FontChoice[] = [
  { name: "Gloock", value: `var(--font-gloock), ${serif}`, kind: "serif" },
  { name: "Playfair Display", value: `var(--font-playfair), ${serif}`, kind: "serif" },
  { name: "Fraunces", value: `var(--font-fraunces), ${serif}`, kind: "serif" },
  { name: "Sora", value: `var(--font-sora), ${sans}`, kind: "sans" },
  { name: "Nunito", value: `var(--font-nunito), ${sans}`, kind: "sans" },
  { name: "Inter", value: `var(--font-inter), ${sans}`, kind: "sans" },
];

export const bodyFonts: readonly FontChoice[] = [
  { name: "Figtree", value: `var(--font-figtree), ${sans}`, kind: "sans" },
  { name: "Inter", value: `var(--font-inter), ${sans}`, kind: "sans" },
  { name: "Nunito", value: `var(--font-nunito), ${sans}`, kind: "sans" },
  { name: "Sora", value: `var(--font-sora), ${sans}`, kind: "sans" },
];

/** The page colour: plain white, or a warm or cool paper with its darker band. */
export const pageTones = ["neutral", "warm", "cool"] as const;
export type PageTone = (typeof pageTones)[number];

export const pageToneColors: Record<
  Exclude<PageTone, "neutral">,
  { paper: string; linen: string }
> = {
  warm: { paper: "#fdf8f4", linen: "#f4ebe3" },
  cool: { paper: "#f6f8fa", linen: "#e9eef3" },
};

export function toneOf(theme: Pick<StoreTheme, "paper">): PageTone {
  if (!theme.paper) return "neutral";
  return theme.paper === pageToneColors.cool.paper ? "cool" : "warm";
}

/** Ready palettes: a main colour, a supporting one and the page tone that suits them. */
export type Palette = { name: string; brand: string; accent: string; tone: PageTone };

export const palettes: readonly Palette[] = [
  { name: "Vinho e folha", brand: "#a81e45", accent: "#2f6b4f", tone: "warm" },
  { name: "Floresta", brand: "#2f6b4f", accent: "#c2410c", tone: "warm" },
  { name: "Mar", brand: "#1d4e89", accent: "#e0703a", tone: "cool" },
  { name: "Ameixa", brand: "#6b2d6b", accent: "#d4a017", tone: "warm" },
  { name: "Terra", brand: "#9a3412", accent: "#3f6212", tone: "warm" },
  { name: "Grafite", brand: "#27272a", accent: "#db2777", tone: "neutral" },
  { name: "Lavanda", brand: "#5b4bb7", accent: "#0f766e", tone: "cool" },
  { name: "Café", brand: "#6f4e37", accent: "#b45309", tone: "warm" },
];

/** What a shop chose in Marca, over its theme. */
export type BrandChoice = Partial<
  Pick<
    StoreTheme,
    | "brand"
    | "accent"
    | "headingFont"
    | "headingFontName"
    | "radius"
    | "bodyFont"
    | "bodyFontName"
    | "buttonShape"
  >
> & { tone?: PageTone };

/** The theme with the shop's choices on top. */
export function applyBrand(theme: StoreTheme, choice: BrandChoice | undefined): StoreTheme {
  if (!choice) return theme;
  const { tone, ...rest } = choice;
  const next: StoreTheme = { ...theme, ...rest };
  if (tone === "neutral") return { ...next, paper: undefined, linen: undefined };
  if (tone) return { ...next, ...pageToneColors[tone] };
  return next;
}
