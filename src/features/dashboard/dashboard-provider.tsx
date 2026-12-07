"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { listCustomers } from "@/data/customers";
import { listOrders } from "@/data/orders";
import { listProducts } from "@/data/products";
import type { Customer } from "@/data/schemas/customer";
import type { Order, OrderStatus } from "@/data/schemas/order";
import type { Product } from "@/data/schemas/product";
import type { Store } from "@/data/schemas/store";
import type { AddOn, DeliveryConfig } from "@/data/schemas/store-config";
import { getDeliveryConfig, listAddOns } from "@/data/store-config";
import { useOrdersStore } from "@/features/orders/orders-store";
import { useCartStore } from "@/features/storefront/cart-store";
import { toIsoDay } from "@/lib/delivery-days";

import { useDashboardStore } from "./dashboard-store";

type Loaded = {
  storeId: string;
  orders: Order[];
  products: Product[];
  customers: Customer[];
  addOns: AddOn[];
  delivery: DeliveryConfig;
  today: string;
};

type DashboardData = {
  stores: readonly Store[];
  store: Store;
  /** True until the browser data and the store data are both ready. */
  loading: boolean;
  /** True when the store data could not be loaded. `retry` tries again. */
  failed: boolean;
  retry: () => void;
  /** Today as YYYY-MM-DD, in the browser's time zone. */
  today: string;
  orders: Order[];
  products: Product[];
  customers: Customer[];
  addOns: AddOn[];
  delivery: DeliveryConfig | null;
  setOrderStatus: (orderId: string, status: OrderStatus) => void;
  markOrderPaid: (orderId: string) => void;
};

const DashboardContext = createContext<DashboardData | null>(null);

export function useDashboard(): DashboardData {
  const value = use(DashboardContext);
  if (!value) throw new Error("useDashboard must be used inside DashboardProvider");
  return value;
}

type ProviderProps = { stores: readonly Store[]; children: ReactNode };

/** Loads the current store's data once and shares it with every dashboard screen. */
export function DashboardProvider({ stores: listed, children }: ProviderProps) {
  const storeEdits = useDashboardStore((state) => state.storeEdits);
  // What each shop changed about itself in the settings goes on top of the listing.
  const stores = useMemo(
    () => listed.map((store) => ({ ...store, ...storeEdits[store.id] })),
    [listed, storeEdits],
  );
  const storeId = useDashboardStore((state) => state.storeId);
  const statusOverrides = useDashboardStore((state) => state.statusOverrides);
  const paidOverrides = useDashboardStore((state) => state.paidOverrides);
  const addedCustomers = useDashboardStore((state) => state.addedCustomers);
  const productEdits = useDashboardStore((state) => state.productEdits);
  const deliveryEdits = useDashboardStore((state) => state.deliveryEdits);
  const placedOrders = useOrdersStore((state) => state.orders);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    void Promise.all([
      useDashboardStore.persist.rehydrate(),
      useOrdersStore.persist.rehydrate(),
      useCartStore.persist.rehydrate(),
    ]).then(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    const now = new Date();
    Promise.all([
      listOrders(storeId, now),
      listProducts(storeId),
      listCustomers(storeId),
      listAddOns(storeId),
      getDeliveryConfig(storeId),
    ])
      .then(([orders, products, customers, addOns, delivery]) => {
        if (cancelled) return;
        if (!delivery) throw new Error(`Store ${storeId} has no delivery settings`);
        setFailed(false);
        setLoaded({
          storeId,
          orders: [...orders],
          products: [...products],
          customers: [...customers],
          addOns: [...addOns],
          delivery,
          today: toIsoDay(now),
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, storeId, attempt]);

  const retry = useCallback(() => {
    setFailed(false);
    setAttempt((value) => value + 1);
  }, []);

  /* Orders placed on the storefront live in their own store, so the customer's
     tracking page follows the change. Sample orders get an override instead. */
  const setOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    const placed = useOrdersStore.getState().orders.some((order) => order.id === orderId);
    if (placed) useOrdersStore.getState().setStatus(orderId, status);
    else useDashboardStore.getState().setOrderStatus(orderId, status);
    useDashboardStore.getState().recordStep(orderId, status);
  }, []);

  const markOrderPaid = useCallback((orderId: string) => {
    const placed = useOrdersStore.getState().orders.some((order) => order.id === orderId);
    if (placed) useOrdersStore.getState().markPaid(orderId);
    else useDashboardStore.getState().markOrderPaid(orderId);
  }, []);

  const value = useMemo<DashboardData>(() => {
    const store = stores.find((item) => item.id === storeId) ?? stores[0];
    const base = { stores, store, retry, setOrderStatus, markOrderPaid };
    if (loaded === null || loaded.storeId !== store.id) {
      return {
        ...base,
        loading: !failed,
        failed,
        today: "",
        orders: [],
        products: [],
        customers: [],
        addOns: [],
        delivery: null,
      };
    }

    const orders = [...placedOrders.filter((order) => order.storeId === store.id), ...loaded.orders]
      .map((order) => ({
        ...order,
        status: statusOverrides[order.id] ?? order.status,
        paid: paidOverrides[order.id] ?? order.paid,
      }))
      .sort((a, b) => b.number - a.number);

    const edited = Object.values(productEdits).filter((product) => product.storeId === store.id);
    const products = [
      ...edited.filter((product) => !loaded.products.some((item) => item.id === product.id)),
      ...loaded.products.map((product) => productEdits[product.id] ?? product),
    ];

    const edit = deliveryEdits[store.id];
    const delivery: DeliveryConfig = edit
      ? {
          ...loaded.delivery,
          sameDayCutoffHour: edit.sameDayCutoffHour,
          closedWeekdays: edit.closedWeekdays,
          slots: loaded.delivery.slots.map((slot) => ({
            ...slot,
            available: slot.available && !edit.slotsOff?.includes(slot.id),
          })),
          neighborhoods: edit.areas
            ? [...loaded.delivery.neighborhoods.filter((item) => item.pickup), ...edit.areas]
            : loaded.delivery.neighborhoods.map((item) => ({
                ...item,
                fee: edit.fees[item.id] ?? item.fee,
              })),
        }
      : loaded.delivery;

    return {
      ...base,
      loading: false,
      failed: false,
      today: loaded.today,
      orders,
      products,
      customers: [
        ...addedCustomers.filter((customer) => customer.storeId === store.id),
        ...loaded.customers,
      ],
      addOns: loaded.addOns,
      delivery,
    };
  }, [
    stores,
    storeId,
    loaded,
    failed,
    retry,
    setOrderStatus,
    markOrderPaid,
    placedOrders,
    paidOverrides,
    addedCustomers,
    statusOverrides,
    productEdits,
    deliveryEdits,
  ]);

  return <DashboardContext value={value}>{children}</DashboardContext>;
}
