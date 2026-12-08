"use client";

import { Check } from "lucide-react";
import { RadioGroup } from "radix-ui";
import { useState } from "react";

import type { Store } from "@/data/schemas/store";
import { Button } from "@/design-system/components/button";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { Segmented } from "@/design-system/components/segmented";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { getTheme } from "@/design-system/themes";
import {
  bodyFonts,
  headingFonts,
  pageToneColors,
  palettes,
  toneOf,
  type BrandChoice,
  type PageTone,
} from "@/design-system/themes/brand-options";
import { isHexColor } from "@/design-system/themes/color";
import type { RadiusOption } from "@/design-system/themes/types";

import { useDashboardStore, type ThemeDraft } from "./dashboard-store";
import { SettingsBlock } from "./settings-catalog";

const radiusOptions = [
  { value: "sharp", label: "Retos" },
  { value: "soft", label: "Suaves" },
  { value: "round", label: "Arredondados" },
] as const satisfies readonly { value: RadiusOption; label: string }[];

const buttonOptions = [
  { value: "default", label: "Padrão" },
  { value: "pill", label: "Pílula" },
] as const;

const toneOptions = [
  { value: "neutral", label: "Branco" },
  { value: "warm", label: "Quente" },
  { value: "cool", label: "Frio" },
] as const satisfies readonly { value: PageTone; label: string }[];

/** A swatch of two colours, the main one over the supporting one. */
function Swatch({ brand, accent }: { brand: string; accent: string }) {
  return (
    <span aria-hidden className="flex shrink-0 -space-x-1.5">
      <span
        className="size-(--c-swatch-size) rounded-full border-2 border-surface"
        style={{ background: brand }}
      />
      <span
        className="size-(--c-swatch-size) rounded-full border-2 border-surface"
        style={{ background: accent }}
      />
    </span>
  );
}

/** A colour typed as a code or picked on the palette; it applies once it is a full code. */
function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  const [shown, setShown] = useState(value);
  // A colour chosen elsewhere, such as a palette, replaces what was typed.
  if (shown !== value) {
    setShown(value);
    setText(value);
  }
  const invalid = !isHexColor(text);
  return (
    <Field label={label} error={invalid ? "Use um código de 6 dígitos começando com #" : undefined}>
      {(field) => (
        <div className="flex gap-2">
          <input
            type="color"
            aria-label={`${label}: escolher na paleta`}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="h-(--c-control-height-md) w-(--c-control-height-md) shrink-0 cursor-pointer rounded-md border border-border bg-surface p-1 focus-ring"
          />
          <Input
            {...field}
            value={text}
            placeholder={value}
            className="font-mono"
            onChange={(event) => {
              setText(event.target.value);
              if (isHexColor(event.target.value)) onChange(event.target.value.toLowerCase());
            }}
          />
        </div>
      )}
    </Field>
  );
}

/**
 * The store's look: palette, colours, page tone, fonts, corners and buttons.
 * Each choice applies at once to the storefront open in this browser and to
 * the preview beside it, and can be undone.
 */
export function BrandForm({ store }: { store: Store }) {
  const base = getTheme(store.themeId);
  const saved = useDashboardStore((state) => state.themeDrafts[store.id]);
  const saveThemeDraft = useDashboardStore((state) => state.saveThemeDraft);
  const resetThemeDraft = useDashboardStore((state) => state.resetThemeDraft);

  const current: Required<Omit<BrandChoice, "headingFont" | "bodyFont">> = {
    brand: saved?.brand ?? base.brand,
    accent: saved?.accent ?? base.accent,
    headingFontName: saved?.headingFontName ?? base.headingFontName,
    bodyFontName: saved?.bodyFontName ?? base.bodyFontName ?? "Inter",
    radius: saved?.radius ?? base.radius,
    buttonShape: saved?.buttonShape ?? base.buttonShape ?? "default",
    tone: saved?.tone ?? toneOf(base),
  };

  const apply = (change: Partial<typeof current>, message?: string) => {
    const next = { ...current, ...change };
    const draft: ThemeDraft = {
      ...next,
      headingFont:
        headingFonts.find((font) => font.name === next.headingFontName)?.value ?? base.headingFont,
      bodyFont: bodyFonts.find((font) => font.name === next.bodyFontName)?.value,
    };
    saveThemeDraft(store.id, draft);
    if (!message) return;
    const before = saved;
    toast(
      message,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          if (before) saveThemeDraft(store.id, before);
          else resetThemeDraft(store.id);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  const paletteChosen = palettes.find(
    (palette) => palette.brand === current.brand && palette.accent === current.accent,
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-prose text-body-sm text-text-muted">
          Tudo muda na hora, na prévia e na vitrine. O sistema ajusta sozinho as cores de texto, o
          modo escuro e os tons claros para manter a leitura.
        </p>
        {saved ? (
          <Button
            variant="ghost"
            onClick={() => {
              const before = saved;
              resetThemeDraft(store.id);
              toast(
                "A marca voltou ao original",
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    saveThemeDraft(store.id, before);
                    dismissToasts();
                  }}
                >
                  Desfazer
                </Button>,
              );
            }}
          >
            Voltar ao original
          </Button>
        ) : null}
      </div>

      <SettingsBlock
        id="paletas"
        title="Paletas prontas"
        hint="Um ponto de partida. Depois dá para ajustar cada cor."
      >
        <RadioGroup.Root
          aria-labelledby="paletas"
          value={paletteChosen?.name ?? ""}
          onValueChange={(name) => {
            const palette = palettes.find((item) => item.name === name);
            if (palette)
              apply(
                { brand: palette.brand, accent: palette.accent, tone: palette.tone },
                `Paleta ${palette.name}`,
              );
          }}
          className="grid grid-cols-2 gap-2 2xl:grid-cols-4"
        >
          {palettes.map((palette) => (
            <RadioGroup.Item
              key={palette.name}
              value={palette.name}
              className="group flex items-center gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5 text-left focus-ring transition-colors duration-fast hover:border-border-strong data-[state=checked]:border-brand data-[state=checked]:ring-1 data-[state=checked]:ring-brand"
            >
              <Swatch brand={palette.brand} accent={palette.accent} />
              <span className="min-w-0 flex-1 truncate text-body-sm font-semibold">
                {palette.name}
              </span>
              <Check
                className="hidden size-4 shrink-0 text-brand-text group-data-[state=checked]:block"
                aria-hidden
              />
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
      </SettingsBlock>

      <SettingsBlock
        id="cores"
        title="Cores"
        hint="A da marca vai nos botões e títulos; a de apoio, nos selos e destaques."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <ColorField
            label="Cor da marca"
            value={current.brand}
            onChange={(brand) => apply({ brand })}
          />
          <ColorField
            label="Cor de apoio"
            value={current.accent}
            onChange={(accent) => apply({ accent })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-body-sm font-semibold">Fundo da página</p>
          <RadioGroup.Root
            aria-label="Fundo da página"
            value={current.tone}
            onValueChange={(tone) =>
              apply(
                { tone: tone as PageTone },
                `Fundo ${toneOptions.find((item) => item.value === tone)?.label.toLowerCase()}`,
              )
            }
            className="grid grid-cols-3 gap-2 sm:max-w-(--c-showcase-segmented-width)"
          >
            {toneOptions.map((option) => (
              <RadioGroup.Item
                key={option.value}
                value={option.value}
                className="flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-body-sm font-semibold focus-ring hover:border-border-strong data-[state=checked]:border-brand data-[state=checked]:ring-1 data-[state=checked]:ring-brand"
              >
                <span
                  aria-hidden
                  className="size-(--c-swatch-size) shrink-0 rounded-full border border-border-strong bg-surface"
                  style={
                    option.value === "neutral"
                      ? undefined
                      : { background: pageToneColors[option.value].linen }
                  }
                />
                {option.label}
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
        </div>
      </SettingsBlock>

      <SettingsBlock id="fontes" title="Fontes" hint="Uma para os títulos e outra para os textos.">
        <div className="flex flex-col gap-1.5">
          <p className="text-body-sm font-semibold">Títulos</p>
          <RadioGroup.Root
            aria-label="Fonte dos títulos"
            value={current.headingFontName}
            onValueChange={(headingFontName) =>
              apply({ headingFontName }, `Títulos em ${headingFontName}`)
            }
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {headingFonts.map((font) => (
              <RadioGroup.Item
                key={font.name}
                value={font.name}
                className="flex h-(--c-font-sample-height) flex-col items-start justify-center gap-0.5 rounded-md border border-border bg-surface px-3 text-left focus-ring hover:border-border-strong data-[state=checked]:border-brand data-[state=checked]:ring-1 data-[state=checked]:ring-brand"
              >
                <span className="truncate text-heading" style={{ fontFamily: font.value }}>
                  {store.name.split(" ")[0]}
                </span>
                <span className="text-caption text-text-muted">{font.name}</span>
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-body-sm font-semibold">Textos</p>
          <RadioGroup.Root
            aria-label="Fonte dos textos"
            value={current.bodyFontName}
            onValueChange={(bodyFontName) => apply({ bodyFontName }, `Textos em ${bodyFontName}`)}
            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {bodyFonts.map((font) => (
              <RadioGroup.Item
                key={font.name}
                value={font.name}
                className="flex flex-col items-start gap-0.5 rounded-md border border-border bg-surface px-3 py-2 text-left focus-ring hover:border-border-strong data-[state=checked]:border-brand data-[state=checked]:ring-1 data-[state=checked]:ring-brand"
              >
                <span className="text-body whitespace-nowrap" style={{ fontFamily: font.value }}>
                  Aa Bb 123
                </span>
                <span className="text-caption text-text-muted">{font.name}</span>
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
        </div>
      </SettingsBlock>

      <SettingsBlock
        id="formas"
        title="Formas"
        hint="Cantos de fotos, cartões e campos, e o formato dos botões."
      >
        <div className="grid gap-3 2xl:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <p className="text-body-sm font-semibold">Cantos</p>
            <Segmented
              label="Cantos"
              value={current.radius}
              onChange={(radius) => apply({ radius }, "Cantos trocados")}
              options={radiusOptions}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-body-sm font-semibold">Botões</p>
            <Segmented
              label="Botões"
              value={current.buttonShape}
              onChange={(buttonShape) => apply({ buttonShape }, "Botões trocados")}
              options={buttonOptions}
            />
          </div>
        </div>
      </SettingsBlock>
    </div>
  );
}
