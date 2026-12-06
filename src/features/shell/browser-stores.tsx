"use client";

import { useEffect } from "react";

import { useOrdersStore } from "@/features/orders/orders-store";
import { useCartStore } from "@/features/storefront/cart-store";

/** Loads what was saved in the browser (cart and orders) once the page is live. */
export function BrowserStores() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useOrdersStore.persist.rehydrate();
  }, []);
  return null;
}
