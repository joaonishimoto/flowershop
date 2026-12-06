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
  quizOpen: boolean;
  setCategory: (categoryId: string | null) => void;
  setOccasion: (occasion: Occasion | null) => void;
  setSearch: (search: string) => void;
  setBudget: (budget: PriceRange | null) => void;
  setQuizOpen: (open: boolean) => void;
  /** Shows the whole catalogue again. */
  resetFilters: () => void;
};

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
  quizOpen: false,
  setCategory: (categoryId) => set({ categoryId }),
  setOccasion: (occasion) => set({ occasion }),
  setSearch: (search) => set({ search }),
  setBudget: (budget) => set({ budget }),
  setQuizOpen: (quizOpen) => set({ quizOpen }),
  resetFilters: () => set({ categoryId: null, occasion: null, search: "", budget: null }),
}));

export const CATALOG_ID = "catalogo";
export const VISIT_ID = "loja";

/** Brings the catalogue into view, respecting the visitor's motion preference. */
export function scrollToCatalog() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById(CATALOG_ID)
    ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
