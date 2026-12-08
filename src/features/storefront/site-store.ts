"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  parsePreview,
  PREVIEW_PARAM,
  variantOf,
  type SiteSection,
  type SiteVariant,
  type SiteVariants,
} from "./site-options";

import { catalogLookOf, type CatalogLook } from "./catalog-look";
import { pageSectionsOf, type PageSections } from "./page-sections";

/** What a shop chose for its storefront: a look per section, its own banner photos and the catalogue's layout. */
export type SiteEdit = {
  variants: SiteVariants;
  /** Photos that replace the banner's, by slide id. */
  heroImages: Record<string, string>;
  catalog?: Partial<CatalogLook>;
  /** Folds switched off and the order of the ones after the catalogue. */
  sections?: Partial<PageSections>;
};

type SiteState = {
  edits: Record<string, SiteEdit>;
  setVariant: <Section extends SiteSection>(
    storeId: string,
    section: Section,
    variant: SiteVariant<Section>,
  ) => void;
  /** A null photo goes back to the original. */
  setHeroImage: (storeId: string, slideId: string, src: string | null) => void;
  setCatalogLook: (storeId: string, look: Partial<CatalogLook>) => void;
  setPageSections: (storeId: string, sections: PageSections) => void;
};

const empty: SiteEdit = { variants: {}, heroImages: {} };
const STORAGE_KEY = "flowershop:site";

/**
 * The storefront's look, kept in the browser until there is a backend. The
 * settings write it and the storefront reads it, so a choice shows at once.
 */
export const useSiteStore = create<SiteState>()(
  persist(
    (set) => ({
      edits: {},
      setVariant: (storeId, section, variant) =>
        set((state) => {
          const edit = state.edits[storeId] ?? empty;
          return {
            edits: {
              ...state.edits,
              [storeId]: { ...edit, variants: { ...edit.variants, [section]: variant } },
            },
          };
        }),
      setHeroImage: (storeId, slideId, src) =>
        set((state) => {
          const edit = state.edits[storeId] ?? empty;
          const heroImages = { ...edit.heroImages };
          if (src === null) delete heroImages[slideId];
          else heroImages[slideId] = src;
          return { edits: { ...state.edits, [storeId]: { ...edit, heroImages } } };
        }),
      setCatalogLook: (storeId, look) =>
        set((state) => {
          const edit = state.edits[storeId] ?? empty;
          return {
            edits: {
              ...state.edits,
              [storeId]: { ...edit, catalog: { ...edit.catalog, ...look } },
            },
          };
        }),
      setPageSections: (storeId, sections) =>
        set((state) => {
          const edit = state.edits[storeId] ?? empty;
          return { edits: { ...state.edits, [storeId]: { ...edit, sections } } };
        }),
    }),
    { name: STORAGE_KEY, skipHydration: true },
  ),
);

/** True when the browser really kept the photo: a full storage drops it without a word. */
export function heroImageWasKept(src: string): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY)?.includes(src.slice(0, 200)) ?? false;
  } catch {
    return false;
  }
}

const subscribeToAddress = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};

/** The look of a section: a preview in the address wins, then the shop's choice. */
export function useSiteVariant<Section extends SiteSection>(
  storeId: string,
  section: Section,
): SiteVariant<Section> {
  const chosen = useSiteStore((state) => state.edits[storeId]?.variants[section]);
  const preview = useSyncExternalStore(
    subscribeToAddress,
    () => new URLSearchParams(window.location.search).get(PREVIEW_PARAM),
    () => null,
  );
  return variantOf(section, parsePreview(preview)[section] ?? chosen);
}

const noImages: Record<string, string> = {};

export function useHeroImages(storeId: string): Record<string, string> {
  return useSiteStore((state) => state.edits[storeId]?.heroImages) ?? noImages;
}

/** How the shop laid out its catalogue, with the defaults for what it did not choose. */
export function useCatalogLook(storeId: string): CatalogLook {
  const saved = useSiteStore((state) => state.edits[storeId]?.catalog);
  return catalogLookOf(saved);
}

/** Which folds the storefront shows, and in which order. */
export function usePageSections(storeId: string): PageSections {
  const saved = useSiteStore((state) => state.edits[storeId]?.sections);
  return pageSectionsOf(saved);
}
