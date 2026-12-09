"use client";

import {
  CalendarOff,
  Copy,
  ExternalLink,
  Flower2,
  Gift,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";

import { isOnSale, type Product } from "@/data/schemas/product";
import type { StorefrontCategory } from "@/data/schemas/storefront";
import type { AddOn } from "@/data/schemas/store-config";
import { Button } from "@/design-system/components/button";
import { Chip } from "@/design-system/components/chip";
import { DropdownMenuItem } from "@/design-system/components/dropdown-menu";
import { EmptyState } from "@/design-system/components/empty-state";
import { Input } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import { Switch } from "@/design-system/components/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/components/tabs";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { categoryOf, inCategory } from "@/lib/categories";
import { cn } from "@/lib/cn";
import { formatCount, formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";

import { AddOnForm } from "./addon-form";
import {
  CatalogCard,
  CatalogGrid,
  NewCard,
  cardActionClass,
  hiddenUntilHover,
} from "./catalog-card";
import { CategoriesTab } from "./categories-tab";
import type { TabHandle } from "./tab-handle";
import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { ProductForm } from "./product-form";
import { Screen } from "./screen";
import { ShowcasesTab } from "./showcases-tab";

type Tab = "products" | "addons" | "categories" | "showcases";
type Editing<T> = { item: T | null } | null;
type Show = "all" | "onSale" | "soldOut" | "attention";

/** What keeps a product from selling well, in the shop's words. */
function warningsOf(product: Product): string[] {
  if (!product.image && product.price === 0) return ["Sem foto", "sem preço"];
  if (!product.image) return ["Sem foto"];
  return product.price === 0 ? ["Sem preço"] : [];
}

/** Products created here only exist in this browser: the storefront has no page for them yet. */
const isOnStorefront = (product: Product) => !product.id.startsWith("custom-");

/** "Buquês · 3 tamanhos", or "Pacote de 3 itens". */
function metaOf(product: Product, categories: StorefrontCategory[]): string {
  if (product.bundleItems) {
    return `Pacote de ${formatCount(product.bundleItems.length, "item", "itens")}`;
  }
  const type = categoryOf(product, categories)?.name ?? "Sem categoria";
  return product.sizes.length > 1
    ? `${type} · ${formatCount(product.sizes.length, "tamanho", "tamanhos")}`
    : type;
}

/** A dot in the colour of what a filter shows, so the chips read at a glance. */
function Dot({ className }: { className: string }) {
  return (
    <span
      className={cn("size-2 rounded-full group-aria-pressed:bg-on-brand", className)}
      aria-hidden
    />
  );
}

/** A tab with its count beside it, in the brand colour when chosen. */
function CountTab({ value, label, count }: { value: Tab; label: string; count: number }) {
  return (
    <TabsTrigger value={value} className="group flex items-center gap-2 px-1 py-2.5">
      {label}
      <span className="rounded-pill bg-surface-sunken px-2 text-caption font-semibold text-text-muted tabular-nums group-data-[state=active]:bg-brand-subtle group-data-[state=active]:text-brand-text">
        {count}
      </span>
    </TabsTrigger>
  );
}

function withUndo(message: string, undo: () => void) {
  toast(
    message,
    <Button
      variant="secondary"
      size="sm"
      onClick={() => {
        undo();
        dismissToasts();
      }}
    >
      Desfazer
    </Button>,
  );
}

type ProductCardProps = {
  product: Product;
  today: string;
  storeSlug: string;
  categories: StorefrontCategory[];
  onEdit: () => void;
  onDuplicate: () => void;
};

function ProductCard({
  product,
  categories,
  today,
  storeSlug,
  onEdit,
  onDuplicate,
}: ProductCardProps) {
  const saveProduct = useDashboardStore((state) => state.saveProduct);
  const warnings = warningsOf(product);
  const onSale = isOnSale(product, today);
  const outToday = product.available && !onSale;

  const sellOutToday = () => {
    saveProduct({ ...product, soldOutOn: today });
    withUndo(`${product.name} está esgotado só por hoje`, () => saveProduct(product));
  };

  const toggleBestSeller = () => {
    saveProduct({ ...product, bestSeller: !product.bestSeller });
    withUndo(
      product.bestSeller
        ? `${product.name} saiu dos mais vendidos`
        : `${product.name} agora aparece como mais vendido`,
      () => saveProduct(product),
    );
  };

  const setAvailable = (available: boolean) => {
    saveProduct({ ...product, available, soldOutOn: undefined });
    withUndo(available ? `${product.name} voltou à venda` : `${product.name} está esgotado`, () =>
      saveProduct(product),
    );
  };

  return (
    <CatalogCard
      name={product.name}
      image={product.image}
      price={formatPrice(product.price)}
      meta={metaOf(product, categories)}
      // Only what is off sale gets a badge: the exception is what the eye should find.
      status={onSale ? undefined : { tone: "off", label: outToday ? "Volta amanhã" : "Esgotado" }}
      warning={
        warnings.length > 0 ? (
          <p className="flex items-center gap-1 text-caption font-semibold text-warning">
            <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
            {warnings.join(" e ")}
          </p>
        ) : null
      }
      control={
        <Switch label={`${product.name} à venda`} checked={onSale} onCheckedChange={setAvailable} />
      }
      quickAction={
        <button
          type="button"
          onClick={toggleBestSeller}
          aria-pressed={product.bestSeller}
          aria-label={`Mais vendido: ${product.name}`}
          title={product.bestSeller ? "Tirar de mais vendido" : "Marcar como mais vendido"}
          className={cn(
            cardActionClass,
            product.bestSeller
              ? "bg-accent-solid text-on-accent-solid hover:text-on-accent-solid"
              : hiddenUntilHover,
          )}
        >
          <Star className={cn("size-4", product.bestSeller && "fill-current")} aria-hidden />
        </button>
      }
      onOpen={onEdit}
      openLabel={`Editar ${product.name}`}
      menuLabel={`Mais ações de ${product.name}`}
      menu={
        <>
          <DropdownMenuItem onSelect={onEdit}>
            <Pencil aria-hidden />
            Editar
          </DropdownMenuItem>
          {onSale ? (
            <DropdownMenuItem onSelect={sellOutToday}>
              <CalendarOff aria-hidden />
              Esgotar só hoje
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onSelect={toggleBestSeller}>
            <Star aria-hidden />
            {product.bestSeller ? "Tirar de mais vendido" : "Marcar como mais vendido"}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onDuplicate}>
            <Copy aria-hidden />
            Duplicar
          </DropdownMenuItem>
          {isOnStorefront(product) ? (
            <DropdownMenuItem asChild>
              <a href={routes.product(storeSlug, product.id)} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden />
                Ver na vitrine
              </a>
            </DropdownMenuItem>
          ) : null}
        </>
      }
    />
  );
}

function CatalogTab({ onNew, onEdit }: { onNew: () => void; onEdit: (product: Product) => void }) {
  const { store, products, categories, today } = useDashboard();
  const saveProduct = useDashboardStore((state) => state.saveProduct);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const category = categories.find((item) => item.id === type);
  const uncategorized = products.filter((product) => !categoryOf(product, categories)).length;
  const [show, setShow] = useState<Show>("all");

  const onSale = products.filter((product) => isOnSale(product, today)).length;
  const soldOut = products.length - onSale;
  const attention = products.filter((product) => warningsOf(product).length > 0).length;
  const found = products.filter(
    (product) =>
      (type === "all" ||
        (type === "none"
          ? !categoryOf(product, categories)
          : category !== undefined && inCategory(product, category))) &&
      (show !== "onSale" || isOnSale(product, today)) &&
      (show !== "soldOut" || !isOnSale(product, today)) &&
      (show !== "attention" || warningsOf(product).length > 0) &&
      product.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const filtering = query.trim() !== "" || type !== "all" || show !== "all";
  const clear = () => {
    setQuery("");
    setType("all");
    setShow("all");
  };

  // The copy starts off sale, so the storefront never shows the same product twice.
  const duplicate = (product: Product) => {
    const copy: Product = {
      ...product,
      id: `custom-${crypto.randomUUID()}`,
      name: `${product.name} (cópia)`,
      available: false,
      bestSeller: false,
    };
    saveProduct(copy);
    onEdit(copy);
    toast("Cópia criada. Ajuste o nome e coloque à venda.");
  };

  if (products.length === 0) {
    return (
      <EmptyState
        icon={Flower2}
        title="Cadastre o primeiro produto"
        description="Com foto, nome e preço ele já aparece na vitrine e pode ser vendido."
        action={<Button onClick={onNew}>Novo produto</Button>}
      />
    );
  }

  const filters: { value: Show; label: string; count: number; dot?: string }[] = [
    { value: "all", label: "Todos", count: products.length },
    { value: "onSale", label: "À venda", count: onSale, dot: "bg-brand" },
    { value: "soldOut", label: "Esgotados", count: soldOut, dot: "bg-accent-solid" },
    { value: "attention", label: "Com aviso", count: attention, dot: "bg-warning" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="-mx-4 scrollbar-none flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0"
          role="group"
          aria-label="Mostrar"
        >
          {filters
            .filter((filter) => filter.value !== "attention" || filter.count > 0)
            .map((filter) => (
              <Chip
                key={filter.value}
                pressed={show === filter.value}
                onClick={() => setShow(filter.value)}
                className="group gap-2"
              >
                {filter.dot ? <Dot className={filter.dot} /> : null}
                {filter.label}
                <span className="tabular-nums opacity-70">{filter.count}</span>
              </Chip>
            ))}
        </div>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1 lg:w-(--c-catalog-search-width) lg:flex-none">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
              aria-hidden
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar"
              aria-label="Buscar produtos"
              className="pl-9"
            />
          </div>
          <Select
            value={type}
            onChange={(event) => setType(event.target.value)}
            aria-label="Filtrar por categoria"
            className="w-auto shrink-0"
          >
            <option value="all">Todas as categorias</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
            {uncategorized > 0 ? <option value="none">Sem categoria</option> : null}
          </Select>
        </div>
      </div>

      {found.length === 0 ? (
        <EmptyState
          size="sm"
          icon={Search}
          title="Nenhum produto encontrado"
          description="Mude a busca ou os filtros para ver os outros produtos."
          action={
            <Button variant="secondary" onClick={clear}>
              Limpar os filtros
            </Button>
          }
        />
      ) : (
        <CatalogGrid>
          {found.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              today={today}
              storeSlug={store.slug}
              categories={categories}
              onEdit={() => onEdit(product)}
              onDuplicate={() => duplicate(product)}
            />
          ))}
          {filtering ? null : <NewCard label="Novo produto" onClick={onNew} />}
        </CatalogGrid>
      )}
    </div>
  );
}

function AddOnsTab({ onNew, onEdit }: { onNew: () => void; onEdit: (addOn: AddOn) => void }) {
  const { store, addOns } = useDashboard();
  const saveAddOns = useDashboardStore((state) => state.saveAddOns);

  const remove = (addOn: AddOn) => {
    saveAddOns(
      store.id,
      addOns.filter((item) => item.id !== addOn.id),
    );
    withUndo(`${addOn.name} saiu dos adicionais`, () => saveAddOns(store.id, addOns));
  };

  if (addOns.length === 0) {
    return (
      <EmptyState
        icon={Gift}
        title="Ofereça algo a mais junto com o pedido"
        description="Um cartão, embrulho para presente ou um mimo: o cliente soma a qualquer produto na cesta."
        action={<Button onClick={onNew}>Novo adicional</Button>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-prose text-body-sm text-text-muted">
        O cliente pode somar a qualquer produto na cesta.
      </p>
      <CatalogGrid>
        {addOns.map((addOn) => (
          <CatalogCard
            key={addOn.id}
            name={addOn.name}
            image={addOn.image}
            price={formatPrice(addOn.price)}
            meta={addOn.detail}
            onOpen={() => onEdit(addOn)}
            openLabel={`Editar ${addOn.name}`}
            menuLabel={`Mais ações de ${addOn.name}`}
            menu={
              <>
                <DropdownMenuItem onSelect={() => onEdit(addOn)}>
                  <Pencil aria-hidden />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem tone="danger" onSelect={() => remove(addOn)}>
                  <Trash2 aria-hidden />
                  Remover
                </DropdownMenuItem>
              </>
            }
          />
        ))}
        <NewCard label="Novo adicional" onClick={onNew} />
      </CatalogGrid>
    </div>
  );
}

const tabByHash: Record<string, Tab> = {
  "#adicionais": "addons",
  "#categorias": "categories",
  "#vitrines": "showcases",
};

/** Opens on another tab when the link says so, as the settings page does. */
const initialTab = (): Tab => {
  if (typeof window === "undefined") return "products";
  return tabByHash[window.location.hash] ?? "products";
};

export function ProductsScreen() {
  const { store, products, addOns, categories } = useDashboard();
  const showcases = useDashboardStore((state) => state.showcaseEdits[store.id]?.themed.length ?? 0);
  const saveAddOns = useDashboardStore((state) => state.saveAddOns);
  const [tab, setTab] = useState<Tab>(initialTab);
  const [product, setProduct] = useState<Editing<Product>>(null);
  // The search opens a product with ?produto=id; it opens once and leaves the address clean.
  const router = useRouter();
  const pathname = usePathname();
  const wanted = useSearchParams().get("produto");
  const [handled, setHandled] = useState<string | null>(null);
  // Waits for the catalogue to load before giving up on the id.
  if (wanted !== handled && (wanted === null || products.length > 0)) {
    setHandled(wanted);
    const found = wanted ? products.find((item) => item.id === wanted) : undefined;
    if (found) {
      setTab("products");
      setProduct({ item: found });
    }
  }
  const [addOn, setAddOn] = useState<Editing<AddOn>>(null);

  const tabHandle = useRef<TabHandle>(null);
  const action: Record<Tab, { label: string; onClick: () => void }> = {
    products: { label: "Novo produto", onClick: () => setProduct({ item: null }) },
    addons: { label: "Novo adicional", onClick: () => setAddOn({ item: null }) },
    categories: { label: "Nova categoria", onClick: () => tabHandle.current?.create() },
    showcases: { label: "Nova vitrine", onClick: () => tabHandle.current?.create() },
  };

  return (
    <Screen
      title="Produtos"
      // Every tab keeps its main button in the same place, at the right of the title.
      actions={
        <Button onClick={action[tab].onClick}>
          <Plus aria-hidden />
          {action[tab].label}
        </Button>
      }
    >
      <Tabs value={tab} onValueChange={(next) => setTab(next as Tab)}>
        <TabsList className="gap-5">
          <CountTab value="products" label="Catálogo" count={products.length} />
          <CountTab value="addons" label="Adicionais" count={addOns.length} />
          <CountTab value="categories" label="Categorias" count={categories.length} />
          <CountTab value="showcases" label="Vitrines" count={showcases + 1} />
        </TabsList>
        <TabsContent value="products" className="pt-5">
          <CatalogTab
            onNew={() => setProduct({ item: null })}
            onEdit={(item) => setProduct({ item })}
          />
        </TabsContent>
        <TabsContent value="addons" className="pt-5">
          <AddOnsTab onNew={() => setAddOn({ item: null })} onEdit={(item) => setAddOn({ item })} />
        </TabsContent>
        <TabsContent value="categories" className="pt-5">
          <CategoriesTab ref={tabHandle} />
        </TabsContent>
        <TabsContent value="showcases" className="pt-5">
          <ShowcasesTab ref={tabHandle} />
        </TabsContent>
      </Tabs>
      <ProductForm
        open={product !== null}
        storeId={store.id}
        product={product?.item ?? null}
        products={products}
        addOns={addOns}
        categories={categories}
        onDone={() => {
          setProduct(null);
          if (wanted) router.replace(pathname, { scroll: false });
        }}
      />
      <AddOnForm
        open={addOn !== null}
        storeId={store.id}
        addOn={addOn?.item ?? null}
        onSave={(saved) =>
          saveAddOns(
            store.id,
            addOns.some((item) => item.id === saved.id)
              ? addOns.map((item) => (item.id === saved.id ? saved : item))
              : [...addOns, saved],
          )
        }
        onDone={() => setAddOn(null)}
      />
    </Screen>
  );
}
