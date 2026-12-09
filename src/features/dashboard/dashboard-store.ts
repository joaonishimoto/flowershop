"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CashEntry } from "@/data/schemas/cash";
import type { Customer, ImportantDate } from "@/data/schemas/customer";
import type { Order, OrderEdit, OrderStatus } from "@/data/schemas/order";
import type { Product } from "@/data/schemas/product";
import type { StoreAddress } from "@/data/schemas/store";
import type { AddOn, Coupon, DeliveryConfig, SpecialDay } from "@/data/schemas/store-config";
import type { ShowcaseSet } from "@/data/schemas/showcase";
import type { StorefrontCategory } from "@/data/schemas/storefront";
import type { StoreTheme } from "@/design-system/themes";
import type { PageTone } from "@/design-system/themes/brand-options";

export type ThemeDraft = Pick<
  StoreTheme,
  "brand" | "accent" | "headingFont" | "headingFontName" | "radius"
> &
  Partial<Pick<StoreTheme, "bodyFont" | "bodyFontName" | "buttonShape">> & {
    /** The page colour; left out, the theme's own. */
    tone?: PageTone;
  };
export type DeliveryEdit = {
  sameDayCutoffHour: number;
  closedWeekdays: number[];
  /** Delivery fee in cents, by neighbourhood id. */
  fees: Record<string, number>;
  /** The areas the shop delivers to, when it added, renamed or removed one. */
  areas?: { id: string; name: string; fee: number; city?: string; districts?: string[] }[];
  /** Delivery windows the shop is not using, by slot id. */
  slotsOff?: string[];
  /** Most orders per delivery window. Null when the shop took the limit off. */
  slotLimit?: number | null;
  specialDays?: SpecialDay[];
  /** The shop's own discount codes, when it changed them. */
  coupons?: Coupon[];
  /** The shop's own free delivery offer. Null when it switched the offer off. */
  freeDelivery?: DeliveryConfig["freeDelivery"] | null;
};
/** The delivery rules of a shop with what it changed in the settings on top. */
export function applyDeliveryEdit(
  delivery: DeliveryConfig,
  edit: DeliveryEdit | undefined,
): DeliveryConfig {
  if (!edit) return delivery;
  return {
    ...delivery,
    sameDayCutoffHour: edit.sameDayCutoffHour,
    closedWeekdays: edit.closedWeekdays,
    slots: delivery.slots.map((slot) => ({
      ...slot,
      available: slot.available && !edit.slotsOff?.includes(slot.id),
    })),
    slotLimit: edit.slotLimit === undefined ? delivery.slotLimit : (edit.slotLimit ?? undefined),
    specialDays: edit.specialDays ?? delivery.specialDays,
    coupons: edit.coupons ?? delivery.coupons,
    freeDelivery:
      edit.freeDelivery === undefined ? delivery.freeDelivery : (edit.freeDelivery ?? undefined),
    neighborhoods: edit.areas
      ? [...delivery.neighborhoods.filter((item) => item.pickup), ...edit.areas]
      : delivery.neighborhoods.map((item) => ({
          ...item,
          fee: edit.fees[item.id] ?? item.fee,
        })),
  };
}
/** What the shop wrote down about a customer. */
export type CustomerEdit = { importantDates?: ImportantDate[]; notes?: string };
/** What the shop says about itself, changed in the settings. */
export type StoreEdit = {
  name: string;
  tagline: string;
  city: string;
  whatsapp: string;
  address?: StoreAddress;
};
export type FirstSteps = { storefrontOpened?: boolean; linkShared?: boolean };
type Register = { openedAt: string; openingAmount: number } | null;
/** How the last day ended: what the drawer should hold against what was counted. */
export type Closing = {
  closedAt: string;
  expectedCash: number;
  countedCash: number;
  /** When the register was opened, and what came in and went out until it closed. */
  openedAt?: string;
  totalIn?: number;
  totalOut?: number;
};

type DashboardState = {
  /** Which store the dashboard is showing. A real login will decide this. */
  storeId: string;
  /** Status changes made here, on top of the sample orders. */
  statusOverrides: Record<string, OrderStatus>;
  /** Sample orders marked as paid here. */
  paidOverrides: Record<string, boolean>;
  /** When each order reached each step here, as ISO date-times, by order id. */
  stepTimes: Record<string, Partial<Record<OrderStatus, string>>>;
  /** Orders called off here, by order id. */
  cancellations: Record<string, NonNullable<Order["cancelled"]>>;
  /** Corrections the shop made to an order, by order id. */
  orderEdits: Record<string, OrderEdit>;
  /** Dates and notes the shop keeps about each customer, by customer id. */
  customerEdits: Record<string, CustomerEdit>;
  /** Customers written down while taking an order by hand. */
  addedCustomers: Customer[];
  /** Products edited or created here, keyed by product id. */
  productEdits: Record<string, Product>;
  cashEntries: CashEntry[];
  registers: Record<string, Register>;
  /** The last time each store closed its register, by store id. */
  closings: Record<string, Closing>;
  /** Every closing, newest first, by store id. */
  closingHistory: Record<string, Closing[]>;
  /** When the shop marked each order as paid here, by order id. */
  paidTimes: Record<string, string>;
  themeDrafts: Record<string, ThemeDraft>;
  deliveryEdits: Record<string, DeliveryEdit>;
  /** The extras each shop sells, when it changed the list, by store id. */
  addOnEdits: Record<string, AddOn[]>;
  /** The categories each shop sorts its products in, when it changed them, by store id. */
  categoryEdits: Record<string, StorefrontCategory[]>;
  /** The showcases each shop set up for its storefront, by store id. */
  showcaseEdits: Record<string, ShowcaseSet>;
  storeEdits: Record<string, StoreEdit>;
  /** Plays a short sound when an order comes in. */
  newOrderSound: boolean;
  /** The last filters and view each shop used in Pedidos, as they appear in the address. */
  ordersPrefs: Record<string, string>;
  saveOrdersPrefs: (storeId: string, search: string) => void;
  /** First steps a new store has taken that leave no other trace, by store id. */
  firstSteps: Record<string, FirstSteps>;
  /** The store's own wording of the ready-made WhatsApp messages, by store id. */
  messageTemplates: Record<string, Partial<Record<string, string>>>;
  saveMessageTemplate: (storeId: string, key: string, text: string | null) => void;
  setNewOrderSound: (on: boolean) => void;
  markFirstStep: (storeId: string, step: keyof FirstSteps) => void;
  setStoreId: (storeId: string) => void;
  setOrderStatus: (orderId: string, status: OrderStatus) => void;
  markOrderPaid: (orderId: string) => void;
  /** Writes down when an order placed on the storefront was paid. */
  notePaid: (orderId: string) => void;
  recordStep: (orderId: string, status: OrderStatus) => void;
  cancelOrder: (orderId: string, reason: string) => void;
  /** Puts a cancelled order back in the queue. */
  reopenOrder: (orderId: string) => void;
  /** Null drops every correction, which is how an edit is undone. */
  saveOrderEdit: (orderId: string, edit: OrderEdit | null) => void;
  /** Changes a few fields of an order and keeps the other corrections. */
  patchOrder: (orderId: string, patch: OrderEdit) => void;
  saveCustomerEdit: (customerId: string, edit: CustomerEdit) => void;
  addCustomer: (customer: Customer) => void;
  saveProduct: (product: Product) => void;
  /** Returns the id of the new entry, so it can be undone. */
  addCashEntry: (entry: Omit<CashEntry, "id" | "createdAt">) => string;
  removeCashEntry: (id: string) => void;
  /** Puts back an entry that was just removed. */
  restoreCashEntry: (entry: CashEntry) => void;
  openRegister: (storeId: string, openingAmount: number) => void;
  closeRegister: (storeId: string, closing: Omit<Closing, "closedAt">) => void;
  saveThemeDraft: (storeId: string, draft: ThemeDraft) => void;
  resetThemeDraft: (storeId: string) => void;
  saveDeliveryEdit: (storeId: string, edit: DeliveryEdit) => void;
  saveStoreEdit: (storeId: string, edit: StoreEdit) => void;
  saveAddOns: (storeId: string, addOns: AddOn[]) => void;
  saveCategories: (storeId: string, categories: StorefrontCategory[]) => void;
  saveShowcases: (storeId: string, showcases: ShowcaseSet) => void;
};

/**
 * Everything the dashboard changes, kept in the browser until there is a
 * backend. Each action maps to one future database write.
 */
export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      storeId: "store_amaryllis",
      statusOverrides: {},
      paidOverrides: {},
      stepTimes: {},
      cancellations: {},
      orderEdits: {},
      customerEdits: {},
      addedCustomers: [],
      productEdits: {},
      cashEntries: [],
      registers: {},
      closings: {},
      closingHistory: {},
      paidTimes: {},
      themeDrafts: {},
      deliveryEdits: {},
      addOnEdits: {},
      categoryEdits: {},
      showcaseEdits: {},
      storeEdits: {},
      newOrderSound: false,
      ordersPrefs: {},
      saveOrdersPrefs: (storeId, search) =>
        set((state) => ({ ordersPrefs: { ...state.ordersPrefs, [storeId]: search } })),
      firstSteps: {},
      messageTemplates: {},
      saveMessageTemplate: (storeId, key, text) =>
        set((state) => {
          const own = { ...state.messageTemplates[storeId] };
          if (text === null) delete own[key];
          else own[key] = text;
          return { messageTemplates: { ...state.messageTemplates, [storeId]: own } };
        }),
      setNewOrderSound: (newOrderSound) => set({ newOrderSound }),
      markFirstStep: (storeId, step) =>
        set((state) => ({
          firstSteps: {
            ...state.firstSteps,
            [storeId]: { ...state.firstSteps[storeId], [step]: true },
          },
        })),
      setStoreId: (storeId) => set({ storeId }),
      setOrderStatus: (orderId, status) =>
        set((state) => ({ statusOverrides: { ...state.statusOverrides, [orderId]: status } })),
      markOrderPaid: (orderId) =>
        set((state) => ({
          paidOverrides: { ...state.paidOverrides, [orderId]: true },
          paidTimes: { ...state.paidTimes, [orderId]: new Date().toISOString() },
        })),
      notePaid: (orderId) =>
        set((state) => ({
          paidTimes: { ...state.paidTimes, [orderId]: new Date().toISOString() },
        })),
      recordStep: (orderId, status) =>
        set((state) => ({
          stepTimes: {
            ...state.stepTimes,
            [orderId]: { ...state.stepTimes[orderId], [status]: new Date().toISOString() },
          },
        })),
      cancelOrder: (orderId, reason) =>
        set((state) => ({
          cancellations: {
            ...state.cancellations,
            [orderId]: { at: new Date().toISOString(), reason },
          },
        })),
      reopenOrder: (orderId) =>
        set((state) => ({
          cancellations: Object.fromEntries(
            Object.entries(state.cancellations).filter(([key]) => key !== orderId),
          ),
        })),
      saveOrderEdit: (orderId, edit) =>
        set((state) => ({
          orderEdits: edit
            ? { ...state.orderEdits, [orderId]: edit }
            : Object.fromEntries(
                Object.entries(state.orderEdits).filter(([key]) => key !== orderId),
              ),
        })),
      patchOrder: (orderId, patch) =>
        set((state) => ({
          orderEdits: {
            ...state.orderEdits,
            [orderId]: { ...state.orderEdits[orderId], ...patch },
          },
        })),
      saveCustomerEdit: (customerId, edit) =>
        set((state) => ({
          customerEdits: {
            ...state.customerEdits,
            [customerId]: { ...state.customerEdits[customerId], ...edit },
          },
        })),
      addCustomer: (customer) =>
        set((state) => ({ addedCustomers: [customer, ...state.addedCustomers] })),
      saveProduct: (product) =>
        set((state) => ({ productEdits: { ...state.productEdits, [product.id]: product } })),
      addCashEntry: (entry) => {
        const id = crypto.randomUUID();
        set((state) => ({
          cashEntries: [
            { ...entry, id, createdAt: new Date().toISOString() },
            ...state.cashEntries,
          ],
        }));
        return id;
      },
      removeCashEntry: (id) =>
        set((state) => ({ cashEntries: state.cashEntries.filter((entry) => entry.id !== id) })),
      restoreCashEntry: (entry) => set((state) => ({ cashEntries: [entry, ...state.cashEntries] })),
      openRegister: (storeId, openingAmount) =>
        set((state) => ({
          registers: {
            ...state.registers,
            [storeId]: { openedAt: new Date().toISOString(), openingAmount },
          },
        })),
      // The lines stay, so the finance screen can count what was spent; the
      // register screen only shows those written since it was opened.
      closeRegister: (storeId, closing) =>
        set((state) => {
          const done = {
            ...closing,
            openedAt: state.registers[storeId]?.openedAt,
            closedAt: new Date().toISOString(),
          };
          return {
            registers: { ...state.registers, [storeId]: null },
            closings: { ...state.closings, [storeId]: done },
            closingHistory: {
              ...state.closingHistory,
              [storeId]: [done, ...(state.closingHistory[storeId] ?? [])].slice(0, 60),
            },
          };
        }),
      saveThemeDraft: (storeId, draft) =>
        set((state) => ({ themeDrafts: { ...state.themeDrafts, [storeId]: draft } })),
      resetThemeDraft: (storeId) =>
        set((state) => ({
          themeDrafts: Object.fromEntries(
            Object.entries(state.themeDrafts).filter(([key]) => key !== storeId),
          ),
        })),
      saveDeliveryEdit: (storeId, edit) =>
        set((state) => ({ deliveryEdits: { ...state.deliveryEdits, [storeId]: edit } })),
      saveAddOns: (storeId, addOns) =>
        set((state) => ({ addOnEdits: { ...state.addOnEdits, [storeId]: addOns } })),
      saveCategories: (storeId, categories) =>
        set((state) => ({ categoryEdits: { ...state.categoryEdits, [storeId]: categories } })),
      saveShowcases: (storeId, showcases) =>
        set((state) => ({ showcaseEdits: { ...state.showcaseEdits, [storeId]: showcases } })),
      saveStoreEdit: (storeId, edit) =>
        set((state) => ({ storeEdits: { ...state.storeEdits, [storeId]: edit } })),
    }),
    { name: "flowershop:dashboard", skipHydration: true },
  ),
);
