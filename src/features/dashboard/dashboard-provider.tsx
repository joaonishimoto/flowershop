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
import type { StorefrontCategory } from "@/data/schemas/storefront";
import { getStorefrontContent } from "@/data/storefront";
import { useOrdersStore } from "@/features/orders/orders-store";
import { useCartStore } from "@/features/storefront/cart-store";
import { toIsoDay } from "@/lib/delivery-days";

import { applyDeliveryEdit, useDashboardStore } from "./dashboard-store";

type Loaded = {
  storeId: string;
  orders: Order[];
  products: Product[];
  customers: Customer[];
  addOns: AddOn[];
  categories: StorefrontCategory[];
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
  /** Orders still standing. Cancelled ones are kept apart, out of every queue and total. */
  orders: Order[];
  cancelledOrders: Order[];
  products: Product[];
  customers: Customer[];
  addOns: AddOn[];
  /** The store's categories, in the order the storefront shows them. */
  categories: StorefrontCategory[];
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
  const customerEdits = useDashboardStore((state) => state.customerEdits);
  const addOnEdits = useDashboardStore((state) => state.addOnEdits);
  const categoryEdits = useDashboardStore((state) => state.categoryEdits);
  const cancellations = useDashboardStore((state) => state.cancellations);
  const orderEdits = useDashboardStore((state) => state.orderEdits);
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
      getStorefrontContent(storeId),
    ])
      .then(([orders, products, customers, addOns, delivery, content]) => {
        if (cancelled) return;
        if (!delivery) throw new Error(`Store ${storeId} has no delivery settings`);
        setFailed(false);
        setLoaded({
          storeId,
          orders: [...orders],
          products: [...products],
          customers: [...customers],
          addOns: [...addOns],
          categories: [...content.categories],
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
    if (placed) {
      useOrdersStore.getState().markPaid(orderId);
      useDashboardStore.getState().notePaid(orderId);
    } else useDashboardStore.getState().markOrderPaid(orderId);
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
        cancelledOrders: [],
        products: [],
        customers: [],
        addOns: [],
        categories: [],
        delivery: null,
      };
    }

    const allOrders = [
      ...placedOrders.filter((order) => order.storeId === store.id),
      ...loaded.orders,
    ]
      .map((order) => ({
        ...order,
        ...orderEdits[order.id],
        status: statusOverrides[order.id] ?? order.status,
        paid: paidOverrides[order.id] ?? order.paid,
        cancelled: cancellations[order.id],
      }))
      .sort((a, b) => b.number - a.number);
    const orders = allOrders.filter((order) => !order.cancelled);
    const cancelledOrders = allOrders.filter((order) => order.cancelled);

    const edited = Object.values(productEdits).filter((product) => product.storeId === store.id);
    const products = [
      ...edited.filter((product) => !loaded.products.some((item) => item.id === product.id)),
      ...loaded.products.map((product) => productEdits[product.id] ?? product),
    ];

    const delivery = applyDeliveryEdit(loaded.delivery, deliveryEdits[store.id]);

    return {
      ...base,
      loading: false,
      failed: false,
      today: loaded.today,
      orders,
      cancelledOrders,
      products,
      customers: [
        ...addedCustomers.filter((customer) => customer.storeId === store.id),
        ...loaded.customers,
      ].map((customer) => ({ ...customer, ...customerEdits[customer.id] })),
      addOns: addOnEdits[store.id] ?? loaded.addOns,
      categories: categoryEdits[store.id] ?? loaded.categories,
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
    cancellations,
    orderEdits,
    addOnEdits,
    categoryEdits,
    customerEdits,
    productEdits,
    deliveryEdits,
  ]);

  return <DashboardContext value={value}>{children}</DashboardContext>;
}
