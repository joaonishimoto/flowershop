"use client";

import { SearchX } from "lucide-react";
import { Fragment, useMemo, useState } from "react";

import { occasionLabel, occasions, type Product } from "@/data/schemas/product";
import { Button, buttonVariants } from "@/design-system/components/button";
import { Chip } from "@/design-system/components/chip";
import { PetalsIcon, WhatsAppIcon } from "@/design-system/components/icons";
import { Select } from "@/design-system/components/select";
import { Skeleton } from "@/design-system/components/skeleton";
import { toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import { formatCount, formatPriceShort } from "@/lib/format";
import { routes } from "@/lib/routes";
import { arrangeProducts } from "@/lib/showcases";
import { sameDayWindow } from "@/lib/store-hours";
import { useNow } from "@/lib/use-now";
import { whatsappLink } from "@/lib/whatsapp";

import { useCartStore } from "./cart-store";
import { catalogSortLabel, catalogSorts, type CatalogSort } from "./catalog-look";
import { inCategory, priceSpan } from "./categories";
import { flyToCart } from "./fly-to-cart";
import { ProductCard } from "./product-card";
import { PhotoFan } from "./quiz-teaser";
import { SearchBox } from "./site-header";
import { useCatalogLook } from "./site-store";
import { useStorefront } from "./storefront-provider";
import { useStorefrontUi, type PriceRange } from "./storefront-ui-store";

const sorts = catalogSorts;
type Sort = CatalogSort;
const sortLabel = catalogSortLabel;

/** Price ranges on offer, in cents. */
const priceRanges: readonly { id: string; range: PriceRange }[] = [
  { id: "to-150", range: [0, 15000] },
  { id: "150-200", range: [15000, 20000] },
  { id: "200-250", range: [20000, 25000] },
  { id: "from-250", range: [25000, Infinity] },
];
const ANY_PRICE = "any";

function rangeLabel([min, max]: PriceRange): string {
  if (min === 0) return `Até ${formatPriceShort(max)}`;
  if (max === Infinity) return `Acima de ${formatPriceShort(min)}`;
  return `${formatPriceShort(min)} a ${formatPriceShort(max)}`;
}

const sameRange = (a: PriceRange, b: PriceRange) => a[0] === b[0] && a[1] === b[1];

/** Sorts the grid. A curated list keeps the shop's own order as its recommendation. */
function sortProducts(products: Product[], sort: Sort, curated: boolean): Product[] {
  const byAvailability = (a: Product, b: Product) => Number(b.available) - Number(a.available);
  if (sort === "recommended" && curated) return products.toSorted(byAvailability);
  switch (sort) {
    case "price-asc":
      return products.toSorted((a, b) => a.price - b.price);
    case "price-desc":
      return products.toSorted((a, b) => b.price - a.price);
    case "best-sellers":
      return products.toSorted(
        (a, b) =>
          byAvailability(a, b) ||
          Number(b.bestSeller) - Number(a.bestSeller) ||
          (b.reviewCount ?? 0) - (a.reviewCount ?? 0),
      );
    case "recommended":
      return products.toSorted(
        (a, b) =>
          byAvailability(a, b) ||
          (b.popularity ?? 0) - (a.popularity ?? 0) ||
          Number(b.bestSeller) - Number(a.bestSeller),
      );
  }
}

/** The number of products beside a filter pill, when the shop shows it. */
function Count({ show, value }: { show: boolean; value: number }) {
  return show ? <span className="tabular-nums opacity-70">{value}</span> : null;
}

/** Nudge towards the gift quiz, placed between the first rows of the grid. */
function QuizPromo() {
  const { content } = useStorefront();
  const setQuizOpen = useStorefrontUi((state) => state.setQuizOpen);
  return (
    <li className="col-span-full flex flex-col gap-4 rounded-lg border border-accent/30 bg-accent-subtle p-5 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
      <PhotoFan images={content.quizTeaser.images} />
      <div className="min-w-0 flex-1">
        <h3 className="font-heading text-callout text-accent-text">Ainda em dúvida?</h3>
        <p className="mt-1 text-body-sm text-text-muted sm:text-body">
          Responda 4 perguntas e receba sugestões certas para a ocasião e o seu orçamento.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setQuizOpen(true)}
        className="flex h-(--c-control-height-lg) shrink-0 items-center justify-center rounded-full bg-accent-solid px-6 text-body-sm font-semibold whitespace-nowrap text-on-accent-solid focus-ring transition-opacity duration-base hover:opacity-90"
      >
        {content.quizTeaser.action}
      </button>
    </li>
  );
}

function GridSkeleton() {
  return (
    <div
      className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-6"
      aria-busy="true"
      aria-label="Carregando o catálogo"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="flex flex-col gap-3">
          <Skeleton className="aspect-4/5 w-full" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export { GridSkeleton as CatalogSkeleton };

/** The whole catalogue: filters that stay in reach while scrolling, and the grid of products. */
export function Catalog({ productHeading }: { productHeading?: "h2" | "h3" }) {
  const { storeId, slug, products: allProducts, content, delivery, showcase } = useStorefront();
  const ui = useStorefrontUi();
  const add = useCartStore((state) => state.add);
  const now = useNow();
  const look = useCatalogLook(storeId);
  // The shop picks the order the grid opens with; the customer can still change it.
  const [chosenSort, setSort] = useState<Sort | null>(null);
  const sort = chosenSort ?? look.sort;

  const arrivesToday = now ? sameDayWindow(now, delivery).today : true;
  const category = content.categories.find((item) => item.id === ui.categoryId);
  const query = ui.search.trim().toLowerCase();
  const { budget, occasion } = ui;
  // A search looks through everything; otherwise the showcase decides what shows, and in which order.
  const curated =
    showcase !== undefined &&
    !ui.fullCatalog &&
    query === "" &&
    showcase.selection.productIds.length > 0;
  const limited = showcase?.selection.scope === "picked" && !ui.fullCatalog && query === "";
  const products = useMemo(
    () => (curated || limited ? arrangeProducts(allProducts, showcase!.selection) : allProducts),
    [allProducts, showcase, curated, limited],
  );

  const visible = useMemo(() => {
    const filtered = products.filter(
      (product) =>
        (!category || inCategory(product, category)) &&
        (query === "" ||
          `${product.name} ${product.kind ?? ""} ${product.description}`
            .toLowerCase()
            .includes(query)) &&
        (!budget || (priceSpan(product)[0] <= budget[1] && priceSpan(product)[1] >= budget[0])) &&
        (!occasion || product.occasions.includes(occasion)),
    );
    return sortProducts(filtered, sort, curated);
  }, [products, category, query, budget, occasion, sort, curated]);

  const usedOccasions = occasions.filter((item) =>
    products.some((product) => product.occasions.includes(item)),
  );
  const usedCategories = content.categories.filter((item) =>
    products.some((product) => inCategory(product, item)),
  );
  const filtering = category !== undefined || query !== "" || budget !== null || occasion !== null;
  // The first product shows twice as big, only while the grid shows everything.
  const featured = look.feature && !filtering;
  const showcaseName = showcase?.themed?.name;
  const seeAll = (
    <button
      type="button"
      onClick={() => ui.setFullCatalog(true)}
      className="rounded-sm font-semibold text-brand-text underline underline-offset-4 focus-ring"
    >
      Ver todos os produtos
    </button>
  );
  const knownRange = budget ? priceRanges.find((item) => sameRange(item.range, budget)) : null;

  const addToCart = (product: Product, from: Element) => {
    flyToCart(from);
    add(storeId, {
      productId: product.id,
      sizeId: product.sizes[0]?.id ?? null,
      addOnIds: [],
      quantity: 1,
    });
    toast(
      `${product.name} está na cesta`,
      <Button size="sm" onClick={() => ui.setCartOpen(true)}>
        Ver cesta
      </Button>,
    );
  };

  return (
    <div className="flex flex-col">
      <SearchBox id="busca-catalogo" className="mb-4 lg:hidden" />

      <div className="sticky top-(--c-toolbar-offset) z-sticky -mx-4 border-y border-border bg-bg/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-4">
          <div
            role="group"
            aria-label={
              look.filters === "categories" ? "Filtrar por categoria" : "Filtrar por ocasião"
            }
            className="-mx-4 scrollbar-none flex min-w-0 flex-1 gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:px-1"
          >
            <Chip pressed={false} tone="accent" onClick={() => ui.setQuizOpen(true)}>
              <PetalsIcon className="size-4" />
              Me ajude a escolher
            </Chip>
            {look.filters === "occasions" ? (
              <>
                <Chip pressed={occasion === null} onClick={() => ui.setOccasion(null)}>
                  Todas as ocasiões
                  <Count show={look.counts} value={products.length} />
                </Chip>
                {usedOccasions.map((item) => (
                  <Chip
                    key={item}
                    pressed={occasion === item}
                    onClick={() => ui.setOccasion(occasion === item ? null : item)}
                  >
                    {occasionLabel[item]}
                    <Count
                      show={look.counts}
                      value={products.filter((product) => product.occasions.includes(item)).length}
                    />
                  </Chip>
                ))}
              </>
            ) : null}
            {look.filters === "categories" ? (
              <>
                <Chip pressed={!category} onClick={() => ui.setCategory(null)}>
                  Todas
                  <Count show={look.counts} value={products.length} />
                </Chip>
                {usedCategories.map((item) => (
                  <Chip
                    key={item.id}
                    pressed={category?.id === item.id}
                    onClick={() => ui.setCategory(category?.id === item.id ? null : item.id)}
                  >
                    {item.name}
                    <Count
                      show={look.counts}
                      value={products.filter((product) => inCategory(product, item)).length}
                    />
                  </Chip>
                ))}
              </>
            ) : null}
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-2.5 lg:flex">
            <div className="lg:w-44">
              <Select
                aria-label="Faixa de preço"
                className="rounded-full text-body-sm"
                value={budget ? (knownRange?.id ?? "quiz") : ANY_PRICE}
                onChange={(event) =>
                  ui.setBudget(
                    priceRanges.find((item) => item.id === event.target.value)?.range ?? null,
                  )
                }
              >
                <option value={ANY_PRICE}>Qualquer preço</option>
                {budget && !knownRange ? <option value="quiz">{rangeLabel(budget)}</option> : null}
                {priceRanges.map((item) => (
                  <option key={item.id} value={item.id}>
                    {rangeLabel(item.range)}
                  </option>
                ))}
              </Select>
            </div>
            <div className="lg:w-44">
              <Select
                aria-label="Ordenar"
                className="rounded-full text-body-sm"
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
              >
                {sorts.map((item) => (
                  <option key={item} value={item}>
                    {sortLabel[item]}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>
      </div>

      <p aria-live="polite" className="py-4 text-body-sm text-text-muted">
        {formatCount(visible.length, "produto", "produtos")}
        {category ? ` em ${category.name}` : null}
        {limited && showcaseName && !category ? ` em ${showcaseName}` : null}
        {limited ? (
          <>
            {" · "}
            {seeAll}
          </>
        ) : null}
        {ui.fullCatalog && showcase?.selection.scope === "picked" ? (
          <>
            {" · "}
            <button
              type="button"
              onClick={() => ui.setFullCatalog(false)}
              className="rounded-sm font-semibold text-brand-text underline underline-offset-4 focus-ring"
            >
              {showcaseName ? `Voltar para ${showcaseName}` : "Voltar à vitrine"}
            </button>
          </>
        ) : null}
        {filtering ? (
          <>
            {" · "}
            <button
              type="button"
              onClick={ui.resetFilters}
              className="rounded-sm font-semibold text-brand-text underline underline-offset-4 focus-ring"
            >
              Limpar filtros
            </button>
          </>
        ) : null}
      </p>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border-strong px-6 py-14 text-center">
          <SearchX className="size-8 text-text-muted" aria-hidden />
          <h3 className="font-heading text-heading">Nada encontrado com esses filtros</h3>
          <p className="max-w-prose text-text-muted">
            Tente outra ocasião ou fale com a florista: ela monta sob medida.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {limited ? (
              <Button onClick={() => ui.setFullCatalog(true)}>Ver todos os produtos</Button>
            ) : (
              <Button onClick={ui.resetFilters}>Limpar filtros</Button>
            )}
            <a
              href={whatsappLink(
                content.contact.whatsapp,
                "Olá! Procurei no catálogo e não achei o que queria. Pode me ajudar?",
              )}
              target="_blank"
              rel="noopener"
              className={cn(buttonVariants({ variant: "whatsapp" }))}
            >
              <WhatsAppIcon />
              Pedir sob medida
            </a>
          </div>
        </div>
      ) : (
        <ul
          className={cn(
            "grid grid-flow-dense grid-cols-2 gap-3 md:grid-cols-3 lg:gap-6",
            look.columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4",
          )}
        >
          {visible.map((product, index) => (
            <Fragment key={product.id}>
              {index === 4 && look.helper ? <QuizPromo /> : null}
              <li className={cn(featured && index === 0 && "col-span-2 row-span-2")}>
                <ProductCard
                  look={look.card}
                  featured={featured && index === 0}
                  product={product}
                  href={routes.product(slug, product.id)}
                  heading={productHeading}
                  arrivesToday={arrivesToday}
                  onOpen={() => ui.openProduct(product.id)}
                  onAdd={(event) => addToCart(product, event.currentTarget)}
                />
              </li>
            </Fragment>
          ))}
        </ul>
      )}
    </div>
  );
}
