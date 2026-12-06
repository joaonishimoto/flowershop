import { mockStores } from "@/data/mock/stores";
import type { Store } from "@/data/schemas/store";

/*
 * Data access for stores. Screens call these functions and never read the
 * mock data directly, so swapping the bodies for Supabase queries later does
 * not touch any screen.
 */

export async function listStores(): Promise<readonly Store[]> {
  return mockStores;
}

export async function getStoreBySlug(slug: string): Promise<Store | null> {
  return mockStores.find((store) => store.slug === slug) ?? null;
}
