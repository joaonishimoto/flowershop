"use client";

import { createContext, use, useMemo, type ReactNode } from "react";

import { applyDeliveryEdit, useDashboardStore } from "@/features/dashboard/dashboard-store";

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
  // The delivery rules the shop saved in its panel replace the sample ones.
  const edit = useDashboardStore((state) => state.deliveryEdits[data.storeId]);
  const live = useMemo(
    () => (edit ? { ...data, delivery: applyDeliveryEdit(data.delivery, edit) } : data),
    [data, edit],
  );
  return <StorefrontContext value={live}>{children}</StorefrontContext>;
}

export function useStorefront(): StorefrontData {
  const data = use(StorefrontContext);
  if (!data) throw new Error("useStorefront must be used inside a storefront page");
  return data;
}
