"use client";

import { useEffect } from "react";

import { useDashboardStore } from "@/features/dashboard/dashboard-store";
import { useOrdersStore } from "@/features/orders/orders-store";
import { useCartStore } from "@/features/storefront/cart-store";
import { useSiteStore } from "@/features/storefront/site-store";

/** Loads what was saved in the browser (cart, orders and the storefront's look) once the page is live. */
export function BrowserStores() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useOrdersStore.persist.rehydrate();
    void useSiteStore.persist.rehydrate();
    // What the shop set up in its panel, such as the delivery areas, shows on its storefront.
    void useDashboardStore.persist.rehydrate();
  }, []);
  return null;
}
