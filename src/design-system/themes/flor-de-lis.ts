import type { StoreTheme } from "./types";

/**
 * The standard look of a storefront: olive and dusty rose on warm paper, a
 * display serif for headings and pill buttons. Every store starts from it and
 * swaps the two colours for its own.
 */
export const florDeLisTheme: StoreTheme = {
  id: "flor-de-lis",
  name: "Ateliê Flor de Lis",
  brand: "#3f4a2e",
  accent: "#a8625f",
  headingFont: "var(--font-gloock), 'Iowan Old Style', 'Palatino Linotype', Georgia, serif",
  headingFontName: "Gloock",
  bodyFont: "var(--font-figtree), ui-sans-serif, system-ui, sans-serif",
  bodyFontName: "Figtree",
  paper: "#fbf7f0",
  linen: "#f2eadc",
  radius: "round",
  buttonShape: "pill",
};
