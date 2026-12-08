"use client";

import { create } from "zustand";

import type { Occasion } from "@/data/schemas/product";

/** Price range in cents. The upper end is open when it is Infinity. */
export type PriceRange = readonly [min: number, max: number];

type StorefrontUi = {
  /** Category shown in the catalogue. Null shows everything. */
  categoryId: string | null;
  occasion: Occasion | null;
  search: string;
  /** Budget carried from the gift quiz into the catalogue. */
  budget: PriceRange | null;
  /** True when the customer asked to see every product, past the showcase. */
  fullCatalog: boolean;
  quizOpen: boolean;
  cartOpen: boolean;
  /** Product shown over the page, if any. */
  productId: string | null;
  setCategory: (categoryId: string | null) => void;
  setOccasion: (occasion: Occasion | null) => void;
  setSearch: (search: string) => void;
  setBudget: (budget: PriceRange | null) => void;
  setFullCatalog: (fullCatalog: boolean) => void;
  setQuizOpen: (open: boolean) => void;
  setCartOpen: (open: boolean) => void;
  openProduct: (productId: string | null) => void;
  /** Shows the whole catalogue again. */
  resetFilters: () => void;
};

/** The header button that opens the cart, where focus lands when nothing better is left. */
export const CART_BUTTON_ID = "abrir-cesta";

let opener: Element | null = null;

/** Panels open from many places, so the element that opened one is noted here. */
function rememberOpener() {
  const active = document.activeElement;
  // A panel opened from inside another panel returns to what opened the first one.
  if (active && !active.closest("[role=dialog]")) opener = active;
}

/**
 * Sends focus back to where the customer was when a panel closes. Pass it to
 * the panel's `onCloseAutoFocus`.
 */
export function returnFocus(event: Event) {
  const target =
    opener instanceof HTMLElement && opener.isConnected
      ? opener
      : document.getElementById(CART_BUTTON_ID);
  if (!target) return;
  event.preventDefault();
  target.focus();
}

/**
 * What the customer is looking at right now: catalogue filters and open
 * panels. Shared by the header, the banner and the catalogue, and forgotten
 * when the tab closes.
 */
export const useStorefrontUi = create<StorefrontUi>()((set) => ({
  categoryId: null,
  occasion: null,
  search: "",
  budget: null,
  fullCatalog: false,
  quizOpen: false,
  cartOpen: false,
  productId: null,
  setCategory: (categoryId) => set({ categoryId }),
  setOccasion: (occasion) => set({ occasion }),
  setSearch: (search) => set({ search }),
  setBudget: (budget) => set({ budget }),
  setFullCatalog: (fullCatalog) => set({ fullCatalog }),
  // Only one panel is open at a time.
  setQuizOpen: (quizOpen) => {
    if (quizOpen) rememberOpener();
    set(quizOpen ? { quizOpen, cartOpen: false, productId: null } : { quizOpen });
  },
  setCartOpen: (cartOpen) => {
    if (cartOpen) rememberOpener();
    set(cartOpen ? { cartOpen, quizOpen: false, productId: null } : { cartOpen });
  },
  openProduct: (productId) => {
    if (productId) rememberOpener();
    set(productId ? { productId, quizOpen: false, cartOpen: false } : { productId });
  },
  resetFilters: () =>
    set({ categoryId: null, occasion: null, search: "", budget: null, fullCatalog: false }),
}));

export const CATALOG_ID = "catalogo";
export const VISIT_ID = "loja";
export const FAQ_ID = "duvidas";

/** Brings the catalogue into view, respecting the visitor's motion preference. */
export function scrollToCatalog() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById(CATALOG_ID)
    ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
