"use client";

import { useSyncExternalStore } from "react";

/** Whether a media query matches now, kept up to date. False on the server. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** The breakpoint where the panel has room for a side column (Tailwind's lg). */
export const wideScreen = "(min-width: 64rem)";
