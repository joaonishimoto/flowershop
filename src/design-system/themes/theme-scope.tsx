import type { ComponentProps, ElementType, ReactNode } from "react";

import { PortalHostProvider } from "@/design-system/components/portal-host";

import { themeStyle } from "./derive";
import type { StoreTheme } from "./types";

type ThemeScopeProps<T extends ElementType> = {
  theme: StoreTheme;
  as?: T;
  children?: ReactNode;
} & Omit<ComponentProps<T>, "as" | "style" | "children">;

/**
 * Applies a store theme to everything inside it. The semantic tokens are
 * recomputed here, so any component rendered inside picks up the store's brand.
 */
export function ThemeScope<T extends ElementType = "div">({
  theme,
  as,
  children,
  ...props
}: ThemeScopeProps<T>) {
  const Component: ElementType = as ?? "div";
  return (
    <Component data-theme-scope="" data-theme={theme.id} style={themeStyle(theme)} {...props}>
      <PortalHostProvider>{children}</PortalHostProvider>
    </Component>
  );
}
