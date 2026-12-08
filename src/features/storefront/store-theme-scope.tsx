"use client";

import type { ReactNode } from "react";

import type { StoreTheme } from "@/design-system/themes";
import { applyBrand } from "@/design-system/themes/brand-options";
import { ThemeScope } from "@/design-system/themes/theme-scope";
import { useDashboardStore } from "@/features/dashboard/dashboard-store";

/**
 * The store's theme with what it chose in Configurações › Marca on top, so the
 * storefront open in this browser, and the panel's preview, show the new look at once.
 */
export function StoreThemeScope({
  theme,
  storeId,
  className,
  children,
}: {
  theme: StoreTheme;
  storeId: string;
  className?: string;
  children: ReactNode;
}) {
  const choice = useDashboardStore((state) => state.themeDrafts[storeId]);
  return (
    <ThemeScope theme={applyBrand(theme, choice)} className={className}>
      {children}
    </ThemeScope>
  );
}
