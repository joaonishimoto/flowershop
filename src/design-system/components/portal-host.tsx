"use client";

import { createContext, use, useState, type ReactNode } from "react";

const PortalHostContext = createContext<HTMLElement | null>(null);

/**
 * Gives overlays (dialogs, drawers, menus) a place to render inside the
 * current theme scope. Without it they would be portalled to <body> and lose
 * the store's brand.
 */
export function PortalHostProvider({ children }: { children: ReactNode }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  return (
    <PortalHostContext value={host}>
      {children}
      <div ref={setHost} data-portal-host="" />
    </PortalHostContext>
  );
}

export function usePortalHost(): HTMLElement | null {
  return use(PortalHostContext);
}
