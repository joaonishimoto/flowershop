"use client";

import { ArrowDown, ArrowUp, Columns3, Columns4, Lock } from "lucide-react";
import { useState } from "react";

import type { Store } from "@/data/schemas/store";
import { Button } from "@/design-system/components/button";
import { ChoiceCards } from "@/design-system/components/choice-cards";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { Segmented } from "@/design-system/components/segmented";
import { Select } from "@/design-system/components/select";
import { Switch, SwitchField } from "@/design-system/components/switch";
import { dismissToasts, toast } from "@/design-system/components/toast";
import {
  catalogSortLabel,
  catalogSorts,
  type CatalogCard,
  type CatalogFilter,
  type CatalogLook,
  type CatalogSort,
} from "@/features/storefront/catalog-look";
import {
  beforeSections,
  fixedSections,
  sectionInfo,
  type AfterSection,
  type OptionalSection,
  type PageSections,
} from "@/features/storefront/page-sections";
import { useCatalogLook, usePageSections, useSiteStore } from "@/features/storefront/site-store";
import { cn } from "@/lib/cn";

/** A titled block of the settings, divided from the next by a line. */
export function SettingsBlock({
  id,
  title,
  hint,
  children,
}: {
  id: string;
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-3 border-t border-border pt-5 first:border-t-0 first:pt-0"
    >
      <div>
        <h2 id={id} className="font-semibold">
          {title}
        </h2>
        <p className="text-body-sm text-text-muted">{hint}</p>
      </div>
      {children}
    </section>
  );
}

const rowClass = "flex min-h-(--c-fold-row-height) items-center gap-3 px-3 sm:px-4";

/** The folds of the page: the fixed ones locked, the optional ones with a switch, the last ones in order. */
export function PageFoldsForm({ store }: { store: Store }) {
  const sections = usePageSections(store.id);
  const setPageSections = useSiteStore((state) => state.setPageSections);

  const save = (next: PageSections, message: string) => {
    setPageSections(store.id, next);
    toast(
      message,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setPageSections(store.id, sections);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  const toggle = (id: OptionalSection, on: boolean) =>
    save(
      {
        ...sections,
        hidden: on ? sections.hidden.filter((item) => item !== id) : [...sections.hidden, id],
      },
      on
        ? `${sectionInfo[id].name} voltou para a vitrine`
        : `${sectionInfo[id].name} saiu da vitrine`,
    );

  const move = (index: number, step: -1 | 1) => {
    const order = [...sections.order];
    [order[index], order[index + step]] = [order[index + step], order[index]];
    save({ ...sections, order }, `${sectionInfo[order[index + step]].name} mudou de lugar`);
  };

  const optionalRow = (id: OptionalSection, trailing?: React.ReactNode) => {
    const on = !sections.hidden.includes(id);
    return (
      <li key={id} className={rowClass}>
        <Switch
          label={`Mostrar ${sectionInfo[id].name}`}
          checked={on}
          onCheckedChange={(next) => toggle(id, next)}
        />
        <div className={cn("min-w-0 flex-1 py-2", !on && "opacity-60")}>
          <p className="truncate font-semibold">{sectionInfo[id].name}</p>
          <p className="truncate text-body-sm text-text-muted">{sectionInfo[id].text}</p>
        </div>
        {trailing}
      </li>
    );
  };

  const fixedRow = (id: (typeof fixedSections)[number]) => (
    <li key={id} className={cn(rowClass, "bg-surface-sunken")}>
      <span className="flex w-10 justify-center text-text-muted" title="Sempre aparece">
        <Lock className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 py-2">
        <p className="truncate font-semibold">{sectionInfo[id].name}</p>
        <p className="truncate text-body-sm text-text-muted">
          {sectionInfo[id].text} Sempre aparece.
        </p>
      </div>
    </li>
  );

  const iconButton = "w-(--c-control-height-sm) px-0";

  return (
    <SettingsBlock
      id="dobras"
      title="Dobras da página"
      hint="Banner, catálogo e rodapé sempre aparecem. As outras você liga, desliga e, depois do catálogo, coloca na ordem que quiser."
    >
      <ol
        aria-label="Dobras da página, de cima para baixo"
        className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface"
      >
        {fixedRow("hero")}
        {beforeSections.map((id) => optionalRow(id))}
        {fixedRow("catalog")}
        {sections.order.map((id: AfterSection, index) =>
          optionalRow(
            id,
            <div className="flex shrink-0 items-center gap-0.5">
              <Button
                variant="ghost"
                size="sm"
                className={iconButton}
                aria-label={`Subir ${sectionInfo[id].name}`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp aria-hidden />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className={iconButton}
                aria-label={`Descer ${sectionInfo[id].name}`}
                disabled={index === sections.order.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown aria-hidden />
              </Button>
            </div>,
          ),
        )}
        {fixedRow("footer")}
      </ol>
    </SettingsBlock>
  );
}

const cardOptions = [
  { value: "classic", label: "Clássico", description: "Preço embaixo" },
  { value: "tag", label: "Etiqueta", description: "Preço na foto" },
  { value: "story", label: "Com descrição", description: "Frase do produto" },
] as const satisfies readonly { value: CatalogCard; label: string; description: string }[];

const filterOptions = [
  { value: "occasions", label: "Ocasiões" },
  { value: "categories", label: "Categorias" },
  { value: "none", label: "Sem filtros" },
] as const satisfies readonly { value: CatalogFilter; label: string }[];

/** A text that saves when the field is left, so each letter does not make a new version. */
function SavedText({
  label,
  value,
  placeholder,
  onSave,
}: {
  label: string;
  value: string;
  placeholder: string;
  onSave: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  return (
    <Field label={label} optional>
      {(field) => (
        <Input
          {...field}
          value={draft}
          autoComplete="off"
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => {
            if (draft.trim() !== value) onSave(draft.trim());
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
        />
      )}
    </Field>
  );
}

/** How the catalogue is laid out: title, card, grid, filters and the first order. */
export function CatalogLookForm({
  store,
  defaults,
}: {
  store: Store;
  /** The catalogue's sample title and line, shown as what stays when the fields are empty. */
  defaults: { title: string; text: string };
}) {
  const look = useCatalogLook(store.id);
  const setCatalogLook = useSiteStore((state) => state.setCatalogLook);
  const set = (change: Partial<CatalogLook>) => setCatalogLook(store.id, change);

  return (
    <SettingsBlock
      id="catalogo-aparencia"
      title="Catálogo"
      hint="Como os produtos aparecem. Vale para a vitrine de sempre e para as temáticas."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SavedText
          key={`t-${look.title ?? ""}`}
          label="Título"
          value={look.title ?? ""}
          placeholder={`Ex.: ${defaults.title}`}
          onSave={(title) => set({ title: title || undefined })}
        />
        <SavedText
          key={`x-${look.text ?? ""}`}
          label="Frase"
          value={look.text ?? ""}
          placeholder={`Ex.: ${defaults.text}`}
          onSave={(text) => set({ text: text || undefined })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="text-body-sm font-semibold">Cartão do produto</p>
        <ChoiceCards
          label="Cartão do produto"
          value={look.card}
          onChange={(card) => set({ card })}
          options={cardOptions}
          className="grid-flow-row grid-cols-1 sm:grid-cols-3"
        />
      </div>

      <div className="grid gap-3 2xl:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <p className="text-body-sm font-semibold">Produtos por linha no computador</p>
          <Segmented
            label="Produtos por linha no computador"
            value={String(look.columns) as "3" | "4"}
            onChange={(value) => set({ columns: value === "3" ? 3 : 4 })}
            options={[
              {
                value: "3",
                label: (
                  <>
                    <Columns3 aria-hidden />3
                  </>
                ),
              },
              {
                value: "4",
                label: (
                  <>
                    <Columns4 aria-hidden />4
                  </>
                ),
              },
            ]}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-body-sm font-semibold">Filtros em cima da grade</p>
          <Segmented
            label="Filtros em cima da grade"
            value={look.filters}
            onChange={(filters) => set({ filters })}
            options={filterOptions}
          />
        </div>
      </div>

      <Field label="Ordem ao abrir" hint="O cliente ainda pode trocar.">
        {(field) => (
          <Select
            {...field}
            value={look.sort}
            onChange={(event) => set({ sort: event.target.value as CatalogSort })}
            className="sm:max-w-(--c-catalog-search-width)"
          >
            {catalogSorts.map((sort) => (
              <option key={sort} value={sort}>
                {catalogSortLabel[sort]}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <div className="grid gap-2 sm:grid-cols-2">
        <SwitchField
          label="Primeiro produto em destaque"
          description="Ocupa o lugar de quatro, com a descrição"
          checked={look.feature}
          onCheckedChange={(feature) => set({ feature })}
        />
        <SwitchField
          label="Quantidade nos filtros"
          description="Mostra quantos produtos tem em cada um"
          checked={look.counts}
          disabled={look.filters === "none"}
          onCheckedChange={(counts) => set({ counts })}
        />
        <SwitchField
          label="Bloco de ajuda na grade"
          description="Convite para o teste no meio dos produtos"
          checked={look.helper}
          onCheckedChange={(helper) => set({ helper })}
        />
      </div>
    </SettingsBlock>
  );
}
