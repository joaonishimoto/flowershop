"use client";

import { useEffect, useRef } from "react";

/** Keys and what they do. Letters are matched in lower case; "?" and "/" as typed. */
export type Shortcuts = Record<string, (event: KeyboardEvent) => void>;

/** True while the person is typing or a modal is open, when single keys must not act. */
export function isBusyTarget(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (element?.closest("input, textarea, select, [contenteditable], [role=dialog]")) return true;
  return document.querySelector("[role=dialog][data-state=open]") !== null;
}

/**
 * Single-key shortcuts for a screen, as in Notion and ClickUp. They stay quiet
 * with ⌘, Ctrl or Alt held, while typing and while a modal is open.
 */
export function useShortcuts(shortcuts: Shortcuts, enabled = true) {
  const current = useRef(shortcuts);
  useEffect(() => {
    current.current = shortcuts;
  });
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (isBusyTarget(event.target)) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const run = current.current[key];
      if (!run) return;
      event.preventDefault();
      run(event);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}
