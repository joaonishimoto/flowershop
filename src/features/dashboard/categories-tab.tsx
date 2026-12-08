"use client";

import { ArrowDown, ArrowUp, ImagePlus, Plus, Tags, Trash2 } from "lucide-react";
import { useImperativeHandle, useRef, useState } from "react";

import type { StorefrontCategory } from "@/data/schemas/storefront";
import { Button } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { Input } from "@/design-system/components/input";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { inCategory } from "@/lib/categories";
import { formatCount } from "@/lib/format";
import { readPhoto } from "@/lib/read-photo";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { ProductThumb } from "./product-thumb";
import type { TabHandleProps } from "./tab-handle";

type RowProps = {
  category: StorefrontCategory;
  photo?: StorefrontCategory["image"];
  count: number;
  first: boolean;
  last: boolean;
  onChange: (category: StorefrontCategory) => void;
  onMove: (step: -1 | 1) => void;
  onRemove: () => void;
};

function CategoryRow({
  category,
  photo,
  count,
  first,
  last,
  onChange,
  onMove,
  onRemove,
}: RowProps) {
  const [name, setName] = useState(category.name);
  const fileInput = useRef<HTMLInputElement>(null);

  const rename = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setName(category.name);
      toast("O nome da categoria precisa de pelo menos 2 letras.");
      return;
    }
    if (trimmed !== category.name) onChange({ ...category, name: trimmed });
  };

  return (
    <li className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          readPhoto(file).then(
            (src) => onChange({ ...category, image: { src, alt: category.name } }),
            () => toast("Não deu para abrir esta foto. Tente outra."),
          );
        }}
      />
      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        aria-label={`Trocar a foto de ${category.name}`}
        title="Trocar a foto"
        className="group/photo relative shrink-0 rounded-md focus-ring"
      >
        <ProductThumb image={photo} />
        <span className="absolute inset-0 flex items-center justify-center rounded-md bg-overlay text-on-brand opacity-0 transition-opacity duration-base group-hover/photo:opacity-100">
          <ImagePlus className="size-4" aria-hidden />
        </span>
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Input
          value={name}
          aria-label={`Nome da categoria ${category.name}`}
          placeholder="Nome da categoria"
          autoComplete="off"
          className="h-(--c-control-height-sm) border-transparent bg-transparent px-2 font-semibold hover:border-border focus:border-border-strong"
          onChange={(event) => setName(event.target.value)}
          onBlur={rename}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
            if (event.key === "Escape") setName(category.name);
          }}
        />
        <p className="px-2 text-caption text-text-muted">
          {formatCount(count, "produto", "produtos")}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        <Button
          variant="ghost"
          size="sm"
          className="w-(--c-control-height-sm) px-0"
          aria-label={`Subir ${category.name}`}
          disabled={first}
          onClick={() => onMove(-1)}
        >
          <ArrowUp aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-(--c-control-height-sm) px-0"
          aria-label={`Descer ${category.name}`}
          disabled={last}
          onClick={() => onMove(1)}
        >
          <ArrowDown aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-(--c-control-height-sm) px-0 text-danger"
          aria-label={`Remover ${category.name}`}
          onClick={onRemove}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
    </li>
  );
}

/** The store's own categories: the order here is the order of the storefront. */
export function CategoriesTab({ ref }: TabHandleProps) {
  const { store, products, categories } = useDashboard();
  const saveCategories = useDashboardStore((state) => state.saveCategories);
  const [draft, setDraft] = useState("");
  const draftInput = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => ({ create: () => draftInput.current?.focus() }));
  const save = (next: StorefrontCategory[]) => saveCategories(store.id, next);

  const add = () => {
    const name = draft.trim();
    if (name.length < 2) {
      toast("Dê um nome com pelo menos 2 letras.");
      return;
    }
    save([...categories, { id: `cat-${crypto.randomUUID().slice(0, 8)}`, name }]);
    setDraft("");
    toast(`${name} criada. Escolha os produtos dela ao editar cada um.`);
  };

  const move = (index: number, step: -1 | 1) => {
    const next = [...categories];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    save(next);
  };

  const remove = (category: StorefrontCategory) => {
    save(categories.filter((item) => item.id !== category.id));
    toast(
      `${category.name} removida. Os produtos dela ficam sem categoria.`,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          save(categories);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  const newForm = (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        add();
      }}
    >
      <Input
        ref={draftInput}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Nome da nova categoria"
        aria-label="Nome da nova categoria"
        autoComplete="off"
        className="sm:max-w-(--c-catalog-search-width)"
      />
      <Button type="submit" variant="secondary" className="shrink-0">
        <Plus aria-hidden />
        Adicionar
      </Button>
    </form>
  );

  if (categories.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <EmptyState
          icon={Tags}
          title="Separe seus produtos em categorias"
          description="Elas viram os atalhos da vitrine, como Buquês, Cestas ou Kits. Você escolhe os nomes."
        />
        {newForm}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-prose text-body-sm text-text-muted">
        Viram os atalhos da vitrine, nesta ordem. Toque no nome para renomear e na foto para trocar.
      </p>
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {categories.map((category, index) => {
          const inIt = products.filter((product) => inCategory(product, category));
          return (
            <CategoryRow
              key={category.id}
              category={category}
              photo={category.image ?? inIt.find((product) => product.image)?.image}
              count={inIt.length}
              first={index === 0}
              last={index === categories.length - 1}
              onChange={(changed) =>
                save(categories.map((item) => (item.id === changed.id ? changed : item)))
              }
              onMove={(step) => move(index, step)}
              onRemove={() => remove(category)}
            />
          );
        })}
      </ul>
      {newForm}
    </div>
  );
}
