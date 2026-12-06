import { amaryllisTheme } from "./amaryllis";
import { florDeLisTheme } from "./flor-de-lis";
import { jardimAuroraTheme } from "./jardim-aurora";
import { platformTheme } from "./platform";
import { storeThemeSchema, type StoreTheme } from "./types";

export { platformTheme };
export { deriveThemeVariables, themeStyle } from "./derive";
export type { StoreTheme } from "./types";

/** Every theme is validated once at startup, so a bad colour fails loudly. */
export const themes: readonly StoreTheme[] = [
  platformTheme,
  florDeLisTheme,
  amaryllisTheme,
  jardimAuroraTheme,
].map((theme) => storeThemeSchema.parse(theme));

export function getTheme(id: string): StoreTheme {
  return themes.find((theme) => theme.id === id) ?? platformTheme;
}
