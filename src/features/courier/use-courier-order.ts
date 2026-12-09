"use client";

import { useEffect, useState } from "react";

import { listOrders } from "@/data/orders";
import type { Order } from "@/data/schemas/order";
import { useDashboardStore } from "@/features/dashboard/dashboard-store";
import { useOrdersStore } from "@/features/orders/orders-store";

type CourierOrder = { loading: boolean; order: Order | null; deliveredAt?: string };

/**
 * The order behind a courier's link, with what the shop changed in its panel
 * on top (status, address, who delivers). Until there is a backend it is read
 * from this browser; the same page will then read one row by its link.
 */
export function useCourierOrder(storeId: string, orderId: string): CourierOrder {
  const [hydrated, setHydrated] = useState(false);
  const [samples, setSamples] = useState<Order[] | null>(null);

  useEffect(() => {
    void Promise.all([
      useDashboardStore.persist.rehydrate(),
      useOrdersStore.persist.rehydrate(),
    ]).then(() => setHydrated(true));
  }, []);

  useEffect(() => {
    let cancelled = false;
    void listOrders(storeId, new Date()).then((orders) => {
      if (!cancelled) setSamples(orders);
    });
    return () => {
      cancelled = true;
    };
  }, [storeId]);

  const placed = useOrdersStore((state) =>
    state.orders.find((order) => order.id === orderId && order.storeId === storeId),
  );
  const edit = useDashboardStore((state) => state.orderEdits[orderId]);
  const status = useDashboardStore((state) => state.statusOverrides[orderId]);
  const paid = useDashboardStore((state) => state.paidOverrides[orderId]);
  const cancelled = useDashboardStore((state) => state.cancellations[orderId]);
  const deliveredAt = useDashboardStore((state) => state.stepTimes[orderId]?.delivered);

  if (!hydrated || samples === null) return { loading: true, order: null };
  const base = placed ?? samples.find((order) => order.id === orderId);
  if (!base) return { loading: false, order: null };
  return {
    loading: false,
    order: {
      ...base,
      ...edit,
      status: status ?? base.status,
      paid: paid ?? base.paid,
      cancelled,
    },
    deliveredAt,
  };
}
