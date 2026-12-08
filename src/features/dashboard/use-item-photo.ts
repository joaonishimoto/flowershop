"use client";

import { useCallback } from "react";

import { useDashboard } from "./dashboard-provider";

/** Finds the photo of a line of an order, among the store's products and extras. */
export function useItemPhoto() {
  const { products, addOns } = useDashboard();
  return useCallback(
    (id: string) =>
      products.find((product) => product.id === id)?.image ??
      addOns.find((addOn) => addOn.id === id)?.image,
    [products, addOns],
  );
}
