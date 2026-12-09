"use client";

import type { OrderStatus } from "@/data/schemas/order";
import { useDashboardStore } from "@/features/dashboard/dashboard-store";

import { useOrdersStore } from "./orders-store";

/**
 * Moves an order to a step, wherever it is kept. Orders placed on the
 * storefront live in their own store, so the customer's tracking page follows
 * the change; sample orders get an override. Used by the panel and by the
 * courier's link, so both write the same thing. One database update later.
 */
export function writeOrderStatus(orderId: string, status: OrderStatus): void {
  const placed = useOrdersStore.getState().orders.some((order) => order.id === orderId);
  if (placed) useOrdersStore.getState().setStatus(orderId, status);
  else useDashboardStore.getState().setOrderStatus(orderId, status);
  useDashboardStore.getState().recordStep(orderId, status);
}
