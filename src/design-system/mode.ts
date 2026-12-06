"use client";

import { useSyncExternalStore } from "react";

import { MODE_STORAGE_KEY } from "./mode-script";

export type Mode = "light" | "dark";

function readMode(): Mode {
  return document.documentElement.dataset.mode === "dark" ? "dark" : "light";
}

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-mode"],
  });
  return () => observer.disconnect();
}

export function setMode(mode: Mode): void {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Private browsing: the choice just lasts for this visit.
  }
}

/** Current mode, kept in sync with the data-mode attribute on <html>. */
export function useMode(): Mode {
  return useSyncExternalStore(subscribe, readMode, () => "light");
}
