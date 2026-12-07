"use client";

import { useEffect } from "react";

import { useOrdersStore } from "@/features/orders/orders-store";
import { useCartStore } from "@/features/storefront/cart-store";
import { useSiteStore } from "@/features/storefront/site-store";

/** Loads what was saved in the browser (cart, orders and the storefront's look) once the page is live. */
export function BrowserStores() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useOrdersStore.persist.rehydrate();
    void useSiteStore.persist.rehydrate();
  }, []);
  return null;
}
