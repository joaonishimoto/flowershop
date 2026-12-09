"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import type { Order } from "@/data/schemas/order";
import { buttonVariants } from "@/design-system/components/button";
import { toast } from "@/design-system/components/toast";
import { useOrdersStore } from "@/features/orders/orders-store";
import { routes } from "@/lib/routes";

import { useDashboardStore } from "./dashboard-store";

const ORDERS_KEY = "flowershop:orders";

/** Two short notes, like a shop doorbell. Silent when the browser does not allow sound yet. */
export function chime() {
  try {
    const audio = new AudioContext();
    [660, 880].forEach((frequency, index) => {
      const start = audio.currentTime + index * 0.18;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.2, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.32);
    });
    window.setTimeout(() => void audio.close(), 1000);
  } catch {
    // No sound is fine: the toast and the badge still tell.
  }
}

/**
 * Tells the shop when an order comes in while the dashboard is open: a toast,
 * and a sound when the owner turned it on. Orders placed on the storefront in
 * another tab arrive through the browser's storage.
 */
export function useNewOrderAlert(storeId: string, orders: readonly Order[], loading: boolean) {
  const known = useRef<{ storeId: string; ids: Set<string> } | null>(null);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === ORDERS_KEY) void useOrdersStore.persist.rehydrate();
      // An order marked as delivered on the courier's link, open in another tab, moves here too.
      if (event.key === useDashboardStore.persist.getOptions().name)
        void useDashboardStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (loading) return;
    const ids = new Set(orders.map((order) => order.id));
    const before = known.current;
    known.current = { storeId, ids };
    // The first list of a store is what was already there, not news.
    if (!before || before.storeId !== storeId) return;

    // An order the shop wrote down itself is not news to the shop.
    const fresh = orders.filter(
      (order) =>
        order.status === "new" &&
        !before.ids.has(order.id) &&
        (order.source ?? "storefront") === "storefront",
    );
    if (fresh.length === 0) return;
    toast(
      fresh.length === 1
        ? `Pedido novo: Nº ${fresh[0].number}, de ${fresh[0].buyerName}`
        : `${fresh.length} pedidos novos`,
      <Link
        href={`${routes.dashboardOrders}?fila=novos`}
        className={buttonVariants({ variant: "secondary", size: "sm" })}
      >
        Ver
      </Link>,
    );
    if (useDashboardStore.getState().newOrderSound) chime();
  }, [storeId, orders, loading]);
}
