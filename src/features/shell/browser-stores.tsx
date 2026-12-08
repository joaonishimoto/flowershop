"use client";

import { useEffect } from "react";

import { useDashboardStore } from "@/features/dashboard/dashboard-store";
import { useOrdersStore } from "@/features/orders/orders-store";
import { useCartStore } from "@/features/storefront/cart-store";
import { useSiteStore } from "@/features/storefront/site-store";

/**
 * Loads what was saved in the browser (cart, orders and the storefront's look)
 * once the page is live, and again when another tab or the panel's preview saves.
 */
export function BrowserStores() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useOrdersStore.persist.rehydrate();
    void useSiteStore.persist.rehydrate();
    // What the shop set up in its panel, such as the delivery areas, shows on its storefront.
    void useDashboardStore.persist.rehydrate();

    // The panel's preview is this page in a frame: what the panel saves shows there at once.
    const stores = [useSiteStore, useDashboardStore, useCartStore, useOrdersStore];
    const onStorage = (event: StorageEvent) => {
      const store = stores.find((item) => item.persist.getOptions().name === event.key);
      if (store) void store.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}
