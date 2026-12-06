import { listProducts } from "@/data/products";
import { getDeliveryConfig, listAddOns } from "@/data/store-config";
import { getStorefrontContent } from "@/data/storefront";
import { withBundlePrices } from "@/lib/bundles";
import { resolveCurrentStore } from "@/lib/current-store";

import type { StorefrontData } from "./use-priced-cart";

/** Everything the cart and checkout need about a store, or null if it does not exist. */
export async function loadStorefrontData(slug: string): Promise<StorefrontData | null> {
  const current = await resolveCurrentStore(slug);
  if (!current) return null;
  const storeId = current.store.id;
  const [products, addOns, delivery, content] = await Promise.all([
    listProducts(storeId),
    listAddOns(storeId),
    getDeliveryConfig(storeId),
    getStorefrontContent(storeId),
  ]);
  return {
    storeId,
    slug,
    storeName: current.store.name,
    // Packages show the sum of their items as the price they are compared with.
    products: withBundlePrices(products, addOns),
    addOns,
    delivery,
    content,
  };
}
