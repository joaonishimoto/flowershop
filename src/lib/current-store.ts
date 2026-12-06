import type { Store } from "@/data/schemas/store";
import { getStoreBySlug } from "@/data/stores";
import { getTheme, type StoreTheme } from "@/design-system/themes";

export type CurrentStore = { store: Store; theme: StoreTheme };

/**
 * The single place that decides which store a request belongs to.
 *
 * Today the store comes from the address (/loja/[slug]). When stores get
 * their own domains, only this function changes: it will look the store up
 * by host name and every screen keeps working as is.
 */
export async function resolveCurrentStore(slug: string): Promise<CurrentStore | null> {
  const store = await getStoreBySlug(slug);
  if (!store) return null;
  return { store, theme: getTheme(store.themeId) };
}
