"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { ModeToggle } from "@/design-system/components/mode-toggle";
import { getTheme, themes } from "@/design-system/themes";
import { ThemeScope } from "@/design-system/themes/theme-scope";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";

import { usePreviewStore } from "./preview-store";

const pages = [
  { href: routes.designSystem, label: "Tokens" },
  { href: routes.designSystemComponents, label: "Componentes" },
] as const;

/** Wraps the design system pages in the theme chosen in the toolbar. */
export function PreviewShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const themeId = usePreviewStore((state) => state.themeId);
  const setThemeId = usePreviewStore((state) => state.setThemeId);

  useEffect(() => {
    void usePreviewStore.persist.rehydrate();
  }, []);

  return (
    <ThemeScope theme={getTheme(themeId)} className="min-h-dvh">
      <section
        aria-label="Controles da prévia"
        className="sticky top-0 z-sticky border-b border-border bg-surface"
      >
        <div className="mx-auto flex w-full max-w-content flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
          <nav aria-label="Páginas do design system" className="flex gap-1">
            {pages.map((page) => (
              <Link
                key={page.href}
                href={page.href}
                aria-current={pathname === page.href ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1.5 text-body-sm font-semibold text-text-muted focus-ring transition-colors duration-fast hover:text-text",
                  "aria-[current=page]:bg-surface-sunken aria-[current=page]:text-text",
                )}
              >
                {page.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-body-sm font-semibold">
              Marca
              <select
                value={themeId}
                onChange={(event) => setThemeId(event.target.value)}
                className="h-(--c-control-height-sm) rounded-md border border-border-strong bg-surface px-2 text-body font-normal focus-ring"
              >
                {themes.map((theme) => (
                  <option key={theme.id} value={theme.id}>
                    {theme.name}
                  </option>
                ))}
              </select>
            </label>
            <ModeToggle />
          </div>
        </div>
      </section>
      <div className="mx-auto flex w-full max-w-content flex-col gap-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {children}
      </div>
    </ThemeScope>
  );
}
