"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { create } from "zustand";

type PrintState = { sheet: ReactNode | null; print: (sheet: ReactNode) => void; done: () => void };

const usePrintStore = create<PrintState>()((set) => ({
  sheet: null,
  print: (sheet) => set({ sheet }),
  done: () => set({ sheet: null }),
}));

/** Sends a sheet to the printer: only it goes on paper, not the screen behind. */
export function printSheet(sheet: ReactNode): void {
  usePrintStore.getState().print(sheet);
}

/**
 * Place once in an area that prints. While a sheet waits, the page is marked
 * so the print style sheet hides everything else.
 */
export function PrintHost() {
  const sheet = usePrintStore((state) => state.sheet);
  const done = usePrintStore((state) => state.done);

  useEffect(() => {
    if (sheet === null) return;
    const root = document.documentElement;
    root.dataset.printing = "";
    window.addEventListener("afterprint", done, { once: true });
    // The sheet has to be on the page before the print dialog reads it.
    const frame = window.requestAnimationFrame(() => window.print());
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("afterprint", done);
      delete root.dataset.printing;
    };
  }, [sheet, done]);

  if (sheet === null || typeof document === "undefined") return null;
  return createPortal(<div data-print-sheet="">{sheet}</div>, document.body);
}
