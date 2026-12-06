"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { Order, OrderStatus } from "@/data/schemas/order";

type OrdersState = {
  /** Orders placed in this browser. They stand in for the orders table. */
  orders: Order[];
  place: (order: Omit<Order, "id" | "number" | "status" | "createdAt">) => Order;
  setStatus: (orderId: string, status: OrderStatus) => void;
  markPaid: (orderId: string) => void;
};

/** Sample orders end at 1042, so new ones continue the sequence. */
const FIRST_NUMBER = 1043;

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: [],
      place: (draft) => {
        const order: Order = {
          ...draft,
          id: crypto.randomUUID(),
          number: FIRST_NUMBER + get().orders.length,
          status: "new",
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ orders: [order, ...state.orders] }));
        return order;
      },
      setStatus: (orderId, status) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId ? { ...order, status } : order,
          ),
        })),
      markPaid: (orderId) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId ? { ...order, paid: true } : order,
          ),
        })),
    }),
    { name: "flowershop:orders", skipHydration: true },
  ),
);
