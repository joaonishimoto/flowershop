"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { Place } from "@/lib/delivery-area";
import { lineKey, type CartLine } from "@/lib/pricing";

/** What the customer already told us in the cart, carried into the checkout. */
export type OrderDraft = {
  /** Calendar day, as YYYY-MM-DD. */
  date: string | null;
  slotId: string | null;
  street: string;
  recipientName: string;
  recipientPhone: string;
  cardText: string;
  anonymous: boolean;
  buyerName: string;
  buyerPhone: string;
};

export const emptyDraft: OrderDraft = {
  date: null,
  slotId: null,
  street: "",
  recipientName: "",
  recipientPhone: "",
  cardText: "",
  anonymous: false,
  buyerName: "",
  buyerPhone: "",
};

type CartState = {
  /** One cart per store, keyed by store id. */
  carts: Record<string, CartLine[]>;
  couponCodes: Record<string, string>;
  neighborhoodIds: Record<string, string>;
  /** Where each order goes, as found from the postcode the customer typed. */
  places: Record<string, Place>;
  drafts: Record<string, OrderDraft>;
  /** Adds an extra to a line that is already in the cart. */
  addAddOn: (storeId: string, key: string, addOnId: string) => void;
  saveDraft: (storeId: string, draft: Partial<OrderDraft>) => void;
  add: (storeId: string, line: CartLine) => void;
  setQuantity: (storeId: string, key: string, quantity: number) => void;
  remove: (storeId: string, key: string) => void;
  setCoupon: (storeId: string, code: string | null) => void;
  setNeighborhood: (storeId: string, neighborhoodId: string) => void;
  setPlace: (storeId: string, place: Place | null) => void;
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
      places: {},
      drafts: {},
      addAddOn: (storeId, key, addOnId) =>
        set((state) => {
          const lines = state.carts[storeId] ?? [];
          const target = lines.find((item) => lineKey(item) === key);
          if (!target || target.addOnIds.includes(addOnId)) return state;
          const changed = { ...target, addOnIds: [...target.addOnIds, addOnId] };
          const changedKey = lineKey(changed);
          // The changed line may now be the same choice as another one: merge them.
          const twin = lines.find((item) => item !== target && lineKey(item) === changedKey);
          const next = lines.flatMap((item) => {
            if (item === twin) return [];
            if (item !== target) return [item];
            return [{ ...changed, quantity: clamp(changed.quantity + (twin?.quantity ?? 0)) }];
          });
          return { carts: { ...state.carts, [storeId]: next } };
        }),
      saveDraft: (storeId, draft) =>
        set((state) => ({
          drafts: {
            ...state.drafts,
            [storeId]: { ...emptyDraft, ...state.drafts[storeId], ...draft },
          },
        })),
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
      setPlace: (storeId, place) =>
        set((state) => ({
          places: place ? { ...state.places, [storeId]: place } : without(state.places, storeId),
        })),
      clear: (storeId) =>
        set((state) => ({
          carts: without(state.carts, storeId),
          couponCodes: without(state.couponCodes, storeId),
          drafts: without(state.drafts, storeId),
        })),
    }),
    { name: "flowershop:cart", skipHydration: true },
  ),
);

const EMPTY: CartLine[] = [];

export function useCartLines(storeId: string): CartLine[] {
  return useCartStore((state) => state.carts[storeId] ?? EMPTY);
}

export function useOrderDraft(storeId: string): OrderDraft {
  return useCartStore((state) => state.drafts[storeId] ?? emptyDraft);
}

/** True once the cart saved in the browser has been read. Always false on the server. */
export function useCartReady(): boolean {
  return useSyncExternalStore(
    (onChange) => useCartStore.persist.onFinishHydration(onChange),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );
}
