"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { lineKey, type CartLine } from "@/lib/pricing";

type CartState = {
  /** One cart per store, keyed by store id. */
  carts: Record<string, CartLine[]>;
  couponCodes: Record<string, string>;
  neighborhoodIds: Record<string, string>;
  add: (storeId: string, line: CartLine) => void;
  setQuantity: (storeId: string, key: string, quantity: number) => void;
  remove: (storeId: string, key: string) => void;
  setCoupon: (storeId: string, code: string | null) => void;
  setNeighborhood: (storeId: string, neighborhoodId: string) => void;
  clear: (storeId: string) => void;
};

const MAX_QUANTITY = 20;
const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, quantity));
const without = <T>(record: Record<string, T>, key: string) =>
  Object.fromEntries(Object.entries(record).filter(([entry]) => entry !== key));

/** The customer's cart, kept in the browser until there is a backend. */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      carts: {},
      couponCodes: {},
      neighborhoodIds: {},
      add: (storeId, line) =>
        set((state) => {
          const lines = state.carts[storeId] ?? [];
          const key = lineKey(line);
          const exists = lines.some((item) => lineKey(item) === key);
          const next = exists
            ? lines.map((item) =>
                lineKey(item) === key
                  ? { ...item, quantity: clamp(item.quantity + line.quantity) }
                  : item,
              )
            : [...lines, { ...line, quantity: clamp(line.quantity) }];
          return { carts: { ...state.carts, [storeId]: next } };
        }),
      setQuantity: (storeId, key, quantity) =>
        set((state) => ({
          carts: {
            ...state.carts,
            [storeId]: (state.carts[storeId] ?? []).map((item) =>
              lineKey(item) === key ? { ...item, quantity: clamp(quantity) } : item,
            ),
          },
        })),
      remove: (storeId, key) =>
        set((state) => ({
          carts: {
            ...state.carts,
            [storeId]: (state.carts[storeId] ?? []).filter((item) => lineKey(item) !== key),
          },
        })),
      setCoupon: (storeId, code) =>
        set((state) => ({
          couponCodes: code
            ? { ...state.couponCodes, [storeId]: code }
            : without(state.couponCodes, storeId),
        })),
      setNeighborhood: (storeId, neighborhoodId) =>
        set((state) => ({
          neighborhoodIds: { ...state.neighborhoodIds, [storeId]: neighborhoodId },
        })),
      clear: (storeId) =>
        set((state) => ({
          carts: without(state.carts, storeId),
          couponCodes: without(state.couponCodes, storeId),
        })),
    }),
    { name: "flowershop:cart", skipHydration: true },
  ),
);

const EMPTY: CartLine[] = [];

export function useCartLines(storeId: string): CartLine[] {
  return useCartStore((state) => state.carts[storeId] ?? EMPTY);
}
