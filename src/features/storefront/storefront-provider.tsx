"use client";

import { createContext, use, type ReactNode } from "react";

import type { StorefrontData } from "./use-priced-cart";

const StorefrontContext = createContext<StorefrontData | null>(null);

/** Makes the store, its catalogue and its content available to every storefront component. */
export function StorefrontProvider({
  data,
  children,
}: {
  data: StorefrontData;
  children: ReactNode;
}) {
  return <StorefrontContext value={data}>{children}</StorefrontContext>;
}

export function useStorefront(): StorefrontData {
  const data = use(StorefrontContext);
  if (!data) throw new Error("useStorefront must be used inside a storefront page");
  return data;
}
