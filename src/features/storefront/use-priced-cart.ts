"use client";

import { useMemo } from "react";

import type { Product } from "@/data/schemas/product";
import type { Showcase, ShowcaseSelection } from "@/data/schemas/showcase";
import type { AddOn, DeliveryConfig } from "@/data/schemas/store-config";
import type { StorefrontContent } from "@/data/schemas/storefront";
import { deliveryFeeFor, priceLines, totals } from "@/lib/pricing";
import { useHydrated } from "@/lib/use-hydrated";

import { useCartLines, useCartStore } from "./cart-store";

export type StorefrontData = {
  storeId: string;
  slug: string;
  storeName: string;
  content: StorefrontContent;
  products: Product[];
  addOns: AddOn[];
  delivery: DeliveryConfig;
  /**
   * The showcase the catalogue shows: the products and their order, and the
   * themed showcase on now, if any. Left out, every product in the usual order.
   */
  showcase?: { selection: ShowcaseSelection; themed: Showcase | null };
};

/** The cart joined with the catalogue, the chosen neighbourhood and the coupon. */
export function usePricedCart({
  storeId,
  products,
  addOns,
  delivery,
}: Pick<StorefrontData, "storeId" | "products" | "addOns" | "delivery">) {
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
