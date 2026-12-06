"use client";

import { useEffect, type ReactNode } from "react";

import { ModeToggle } from "@/design-system/components/mode-toggle";
import { getTheme, themes } from "@/design-system/themes";
import { ThemeScope } from "@/design-system/themes/theme-scope";

import { usePreviewStore } from "./preview-store";

type PreviewShellProps = { header: ReactNode; nav: ReactNode; children: ReactNode };

/** Wraps the whole page in the theme chosen in the toolbar. */
export function PreviewShell({ header, nav, children }: PreviewShellProps) {
  const themeId = usePreviewStore((state) => state.themeId);
  const setThemeId = usePreviewStore((state) => state.setThemeId);

  useEffect(() => {
    void usePreviewStore.persist.rehydrate();
  }, []);

  return (
    <ThemeScope theme={getTheme(themeId)} className="min-h-dvh">
      <div className="sticky top-0 z-sticky border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-content flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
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
          <div className="min-w-0 flex-1 basis-full overflow-x-auto md:basis-auto">{nav}</div>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-content flex-col gap-12 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {header}
        {children}
      </div>
    </ThemeScope>
  );
}
