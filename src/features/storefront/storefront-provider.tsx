"use client";

import { createContext, use, useMemo, type ReactNode } from "react";

import { isOnSale } from "@/data/schemas/product";
import { applyDeliveryEdit, useDashboardStore } from "@/features/dashboard/dashboard-store";
import { toIsoDay } from "@/lib/delivery-days";

import type { StorefrontData } from "./use-priced-cart";

const StorefrontContext = createContext<StorefrontData | null>(null);

/** Makes the store, its catalogue and its content available to every storefront component. */
export function StorefrontProvider({
  data,
  children,
}: {
  data: StorefrontData;
  children: ReactNode;
}) {
  // What the shop saved in its panel, in this browser, replaces the sample data.
  const edit = useDashboardStore((state) => state.deliveryEdits[data.storeId]);
  const productEdits = useDashboardStore((state) => state.productEdits);
  const addOns = useDashboardStore((state) => state.addOnEdits[data.storeId]);
  const categories = useDashboardStore((state) => state.categoryEdits[data.storeId]);
  const live = useMemo(() => {
    const edited = Object.values(productEdits).filter(
      (product) => product.storeId === data.storeId,
    );
    if (!edit && !addOns && !categories && edited.length === 0) return data;
    const today = toIsoDay(new Date());
    const products = [
      ...edited.filter((product) => !data.products.some((item) => item.id === product.id)),
      ...data.products.map((product) => productEdits[product.id] ?? product),
    ].map((product) => ({ ...product, available: isOnSale(product, today) }));
    return {
      ...data,
      products,
      addOns: addOns ?? data.addOns,
      content: categories ? { ...data.content, categories } : data.content,
      delivery: applyDeliveryEdit(data.delivery, edit),
    };
  }, [data, edit, addOns, categories, productEdits]);
  return <StorefrontContext value={live}>{children}</StorefrontContext>;
}

export function useStorefront(): StorefrontData {
  const data = use(StorefrontContext);
  if (!data) throw new Error("useStorefront must be used inside a storefront page");
  return data;
}
