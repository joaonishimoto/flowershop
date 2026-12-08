"use client";

import { createContext, use, useMemo, useSyncExternalStore, type ReactNode } from "react";

import { isOnSale } from "@/data/schemas/product";
import { applyDeliveryEdit, useDashboardStore } from "@/features/dashboard/dashboard-store";
import { toIsoDay } from "@/lib/delivery-days";
import { liveShowcase, SHOWCASE_PREVIEW_PARAM } from "@/lib/showcases";

import type { StorefrontData } from "./use-priced-cart";

const StorefrontContext = createContext<StorefrontData | null>(null);

const subscribeToAddress = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};

/** A showcase asked for in the address, so the shop sees it before it goes on. */
function useShowcasePreview(): string | null {
  return useSyncExternalStore(
    subscribeToAddress,
    () => new URLSearchParams(window.location.search).get(SHOWCASE_PREVIEW_PARAM),
    () => null,
  );
}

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
  const showcases = useDashboardStore((state) => state.showcaseEdits[data.storeId]);
  const preview = useShowcasePreview();
  const live = useMemo(() => {
    const edited = Object.values(productEdits).filter(
      (product) => product.storeId === data.storeId,
    );
    if (!edit && !addOns && !categories && !showcases && edited.length === 0) return data;
    const today = toIsoDay(new Date());
    const themed = liveShowcase(showcases, today, preview);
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
      showcase: showcases ? { selection: themed ?? showcases.main, themed } : undefined,
    };
  }, [data, edit, addOns, categories, showcases, preview, productEdits]);
  return <StorefrontContext value={live}>{children}</StorefrontContext>;
}

export function useStorefront(): StorefrontData {
  const data = use(StorefrontContext);
  if (!data) throw new Error("useStorefront must be used inside a storefront page");
  return data;
}
