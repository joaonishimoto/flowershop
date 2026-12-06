import { florDeLisTheme } from "./flor-de-lis";
import type { StoreTheme } from "./types";

/**
 * Sample theme of a fictional store: young and bright. It keeps the standard
 * storefront and changes the colours and the heading font.
 */
export const jardimAuroraTheme: StoreTheme = {
  ...florDeLisTheme,
  id: "jardim-aurora",
  name: "Jardim Aurora",
  brand: "#f2b705",
  accent: "#4338ca",
  headingFont: "var(--font-sora), ui-sans-serif, system-ui, sans-serif",
  headingFontName: "Sora",
  paper: "#fdfaf1",
  linen: "#f7efd9",
};
