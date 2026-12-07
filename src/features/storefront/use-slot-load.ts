"use client";

import { useCallback } from "react";

import { useDashboardStore } from "@/features/dashboard/dashboard-store";
import { useOrdersStore } from "@/features/orders/orders-store";
import { slotIsFull } from "@/lib/delivery-days";

import { useStorefront } from "./storefront-provider";

/**
 * Tells whether a delivery window of a day is full. Until there is a backend it
 * only knows the orders placed in this browser.
 */
export function useSlotIsFull(): (date: string | null, window: string) => boolean {
  const { storeId, delivery } = useStorefront();
  const orders = useOrdersStore((state) => state.orders);
  const cancellations = useDashboardStore((state) => state.cancellations);

  return useCallback(
    (date, window) => {
      if (!date) return false;
      const standing = orders.filter(
        (order) => order.storeId === storeId && !cancellations[order.id],
      );
      return slotIsFull(delivery, standing, date, window);
    },
    [orders, cancellations, storeId, delivery],
  );
}
