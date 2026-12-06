"use client";

import { deriveThemeVariables, getTheme } from "@/design-system/themes";

import { usePreviewStore } from "./preview-store";

const RADIUS_LABEL = { sharp: "Retos", soft: "Suaves", round: "Arredondados" } as const;

/** Shows the few values a store chooses and what the system derives from them. */
export function ThemeInputs() {
  const theme = getTheme(usePreviewStore((state) => state.themeId));
  const derived = Object.entries(deriveThemeVariables(theme));

  const chosen = [
    { label: "Cor da marca", value: theme.brand },
    { label: "Cor de apoio", value: theme.accent },
    { label: "Fonte dos títulos", value: theme.headingFontName },
    { label: "Cantos", value: RADIUS_LABEL[theme.radius] },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-3">
        <h3 className="text-subheading font-semibold">O que a loja escolhe</h3>
        <dl className="divide-y divide-border rounded-lg border border-border bg-surface">
          {chosen.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-4 px-4 py-2.5">
              <dt className="shrink-0 text-text-muted">{item.label}</dt>
              <dd className="min-w-0 truncate font-mono text-body-sm">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <h3 className="text-subheading font-semibold">O que o sistema gera</h3>
        <dl className="divide-y divide-border rounded-lg border border-border bg-surface">
          {derived.map(([name, value]) => (
            <div key={name} className="flex items-center justify-between gap-4 px-4 py-2.5">
              <dt className="shrink-0 font-mono text-body-sm">{name}</dt>
              <dd className="min-w-0 truncate font-mono text-body-sm text-text-muted">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
