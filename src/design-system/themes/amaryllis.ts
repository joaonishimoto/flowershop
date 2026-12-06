import { florDeLisTheme } from "./flor-de-lis";
import type { StoreTheme } from "./types";

/**
 * Sample theme: the standard storefront in the store's own colours. They
 * approximate the amaryllis flower and are placeholders until the store's
 * real brand is supplied.
 */
export const amaryllisTheme: StoreTheme = {
  ...florDeLisTheme,
  id: "amaryllis",
  name: "Amaryllis Arranjos",
  brand: "#a81e45",
  accent: "#2f6b4f",
  paper: "#fdf8f6",
  linen: "#f6ebe7",
};
