"use client";

import { useMemo } from "react";

import type { Product } from "@/data/schemas/product";
import type { AddOn, DeliveryConfig } from "@/data/schemas/store-config";
import { deliveryFeeFor, priceLines, totals } from "@/lib/pricing";
import { useHydrated } from "@/lib/use-hydrated";

import { useCartLines, useCartStore } from "./cart-store";

export type StorefrontData = {
  storeId: string;
  slug: string;
  products: Product[];
  addOns: AddOn[];
  delivery: DeliveryConfig;
};

/** The cart joined with the catalogue, the chosen neighbourhood and the coupon. */
export function usePricedCart({ storeId, products, addOns, delivery }: StorefrontData) {
  const hydrated = useHydrated();
  const rawLines = useCartLines(storeId);
  const couponCode = useCartStore((state) => state.couponCodes[storeId]);
  const neighborhoodId = useCartStore((state) => state.neighborhoodIds[storeId]);

  return useMemo(() => {
    const lines = priceLines(hydrated ? rawLines : [], products, addOns);
    const coupon = delivery.coupons.find((item) => item.code === couponCode) ?? null;
    const neighborhood = delivery.neighborhoods.find((item) => item.id === neighborhoodId) ?? null;
    return {
      hydrated,
      lines,
      coupon,
      neighborhood,
      totals: totals(
        lines,
        deliveryFeeFor(
          lines.reduce((sum, line) => sum + line.total, 0),
          neighborhood,
          delivery.freeDelivery,
        ),
        coupon,
      ),
    };
  }, [hydrated, rawLines, products, addOns, delivery, couponCode, neighborhoodId]);
}
