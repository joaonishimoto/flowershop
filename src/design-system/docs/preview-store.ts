"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type PreviewState = {
  themeId: string;
  setThemeId: (themeId: string) => void;
};

/** Remembers which store's brand the design system page is previewing. */
export const usePreviewStore = create<PreviewState>()(
  persist(
    (set) => ({
      themeId: "platform",
      setThemeId: (themeId) => set({ themeId }),
    }),
    // Rehydrated after mount so the server and first client render match.
    { name: "flowershop:design-system-preview", skipHydration: true },
  ),
);
