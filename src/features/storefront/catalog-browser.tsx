"use client";

import { SearchX } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import {
  occasionLabel,
  occasions,
  productTypeLabel,
  productTypes,
  type Occasion,
  type Product,
  type ProductType,
} from "@/data/schemas/product";
import { Button } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { Select } from "@/design-system/components/select";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";

import { inCategory, priceSpan } from "./categories";
import { ProductCard } from "./product-card";
import { useStorefront } from "./storefront-provider";
import { useStorefrontUi } from "./storefront-ui-store";

type Sort = "relevance" | "price-asc" | "price-desc";

const isOccasion = (value: string | null): value is Occasion =>
  occasions.includes(value as Occasion);

function FilterChip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "h-9 rounded-full border border-border-strong bg-surface px-3 text-body-sm font-semibold whitespace-nowrap focus-ring transition-colors duration-fast hover:bg-surface-sunken",
        "aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-on-brand",
      )}
    >
      {children}
    </button>
  );
}

export function CatalogBrowser({ products, slug }: { products: Product[]; slug: string }) {
  const initialOccasion = useSearchParams().get("ocasiao");
  const { content } = useStorefront();
  const ui = useStorefrontUi();
  const [ownOccasion, setOwnOccasion] = useState<Occasion | null>(
    isOccasion(initialOccasion) ? initialOccasion : null,
  );
  // The header, the banner and the quiz also filter this list.
  const occasion = ui.occasion ?? ownOccasion;
  const setOccasion = (value: Occasion | null) => {
    ui.setOccasion(null);
    setOwnOccasion(value);
  };
  const category = content.categories.find((item) => item.id === ui.categoryId);
  const query = ui.search.trim().toLowerCase();
  const budget = ui.budget;
  const [type, setType] = useState<ProductType | null>(null);
  const [sameDayOnly, setSameDayOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("relevance");

  const visible = useMemo(() => {
    const filtered = products.filter(
      (product) =>
        (!category || inCategory(product, category)) &&
        (query === "" || `${product.name} ${product.description}`.toLowerCase().includes(query)) &&
        (!budget || (priceSpan(product)[0] <= budget[1] && priceSpan(product)[1] >= budget[0])) &&
        (!occasion || product.occasions.includes(occasion)) &&
        (!type || product.type === type) &&
        (!sameDayOnly || (product.sameDayDelivery && product.available)),
    );
    if (sort === "price-asc") return filtered.toSorted((a, b) => a.price - b.price);
    if (sort === "price-desc") return filtered.toSorted((a, b) => b.price - a.price);
    // Relevance: available first, then best sellers.
    return filtered.toSorted(
      (a, b) =>
        Number(b.available) - Number(a.available) || Number(b.bestSeller) - Number(a.bestSeller),
    );
  }, [products, occasion, type, sameDayOnly, sort, category, query, budget]);

  const usedTypes = productTypes.filter((item) => products.some((p) => p.type === item));
  const usedOccasions = occasions.filter((item) =>
    products.some((p) => p.occasions.includes(item)),
  );
  const filtering =
    occasion !== null ||
    type !== null ||
    sameDayOnly ||
    category !== undefined ||
    query !== "" ||
    budget !== null;

  const clear = () => {
    ui.resetFilters();
    setOccasion(null);
    setType(null);
    setSameDayOnly(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div
          role="group"
          aria-label="Filtrar por tipo"
          className="-mx-1 flex gap-2 overflow-x-auto p-1"
        >
          <FilterChip pressed={type === null} onClick={() => setType(null)}>
            Tudo
          </FilterChip>
          {usedTypes.map((item) => (
            <FilterChip key={item} pressed={type === item} onClick={() => setType(item)}>
              {productTypeLabel[item]}
            </FilterChip>
          ))}
        </div>
        <div
          role="group"
          aria-label="Filtrar por ocasião"
          className="-mx-1 flex gap-2 overflow-x-auto p-1"
        >
          {usedOccasions.map((item) => (
            <FilterChip
              key={item}
              pressed={occasion === item}
              onClick={() => setOccasion(occasion === item ? null : item)}
            >
              {occasionLabel[item]}
            </FilterChip>
          ))}
          <FilterChip pressed={sameDayOnly} onClick={() => setSameDayOnly(!sameDayOnly)}>
            Entrega hoje
          </FilterChip>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-body-sm text-text-muted">
          {visible.length} {visible.length === 1 ? "produto" : "produtos"}
          {filtering ? (
            <>
              {" · "}
              <button
                type="button"
                onClick={clear}
                className="rounded-sm font-semibold text-brand-text underline-offset-4 focus-ring hover:underline"
              >
                Limpar filtros
              </button>
            </>
          ) : null}
        </p>
        <label className="flex items-center gap-2 text-body-sm font-semibold">
          Ordenar
          <Select value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
            <option value="relevance">Destaques</option>
            <option value="price-asc">Menor preço</option>
            <option value="price-desc">Maior preço</option>
          </Select>
        </label>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Nenhum produto com esses filtros"
          description="Tente outra ocasião ou veja o catálogo completo."
          action={
            <Button variant="secondary" onClick={clear}>
              Limpar filtros
            </Button>
          }
        />
      ) : (
        <>
          <h2 className="sr-only">Produtos</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {visible.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} href={routes.product(slug, product.id)} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
