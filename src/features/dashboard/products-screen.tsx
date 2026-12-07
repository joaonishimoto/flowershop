"use client";

import {
  CalendarOff,
  Copy,
  Ellipsis,
  ExternalLink,
  Flower2,
  Pencil,
  Plus,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";

import { isOnSale, productTypeLabel, productTypes, type Product } from "@/data/schemas/product";
import { Button } from "@/design-system/components/button";
import { Chip } from "@/design-system/components/chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import { EmptyState } from "@/design-system/components/empty-state";
import { Input } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import { Switch } from "@/design-system/components/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/design-system/components/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/components/tabs";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { formatCount, formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { ProductForm } from "./product-form";
import { ProductThumb } from "./product-thumb";
import { Screen } from "./screen";

type Editing = { product: Product | null } | null;
type Show = "all" | "attention" | "soldOut";

/** What keeps a product from selling well, in the shop's words. */
function warningsOf(product: Product): string[] {
  if (!product.image && product.price === 0) return ["Sem foto", "sem preço"];
  if (!product.image) return ["Sem foto"];
  return product.price === 0 ? ["Sem preço"] : [];
}

/** Products created here only exist in this browser: the storefront has no page for them yet. */
const isOnStorefront = (product: Product) => !product.id.startsWith("custom-");

function sizesOf(product: Product): string {
  if (product.bundleItems) {
    return `Pacote de ${formatCount(product.bundleItems.length, "item", "itens")}`;
  }
  return product.sizes.length > 0 ? product.sizes.map((size) => size.label).join(", ") : "";
}

type RowProps = {
  product: Product;
  today: string;
  storeSlug: string;
  onEdit: () => void;
  onDuplicate: () => void;
};

function ProductRow({ product, today, storeSlug, onEdit, onDuplicate }: RowProps) {
  const saveProduct = useDashboardStore((state) => state.saveProduct);
  const warnings = warningsOf(product);
  const sizes = sizesOf(product);

  const onSale = isOnSale(product, today);
  const outToday = product.available && !onSale;

  const sellOutToday = () => {
    saveProduct({ ...product, soldOutOn: today });
    toast(
      `${product.name} está esgotado só por hoje`,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          saveProduct(product);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  const setAvailable = (available: boolean) => {
    saveProduct({ ...product, available, soldOutOn: undefined });
    toast(
      available ? `${product.name} voltou à venda` : `${product.name} está esgotado`,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          saveProduct(product);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  return (
    <li className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
      <ProductThumb image={product.image} />
      <div className="flex min-w-0 flex-1 flex-col">
        <button
          type="button"
          onClick={onEdit}
          className="truncate rounded-sm text-left font-semibold underline-offset-4 focus-ring hover:underline"
          aria-label={`Editar ${product.name}`}
        >
          {product.name}
        </button>
        <p className="truncate text-body-sm text-text-muted">
          <span className="tabular-nums">{formatPrice(product.price)}</span>
          <span className="max-sm:hidden"> · {productTypeLabel[product.type]}</span>
          {sizes ? <span className="max-sm:hidden"> · {sizes}</span> : null}
          {product.bestSeller ? " · mais vendido" : null}
        </p>
        {warnings.length > 0 ? (
          <p className="flex items-center gap-1 text-body-sm font-semibold text-warning">
            <TriangleAlert className="size-4 shrink-0" aria-hidden />
            {warnings.join(" e ")}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="text-body-sm text-text-muted max-sm:hidden" aria-hidden>
          {onSale ? "À venda" : outToday ? "Volta amanhã" : "Esgotado"}
        </span>
        <Switch label={`${product.name} à venda`} checked={onSale} onCheckedChange={setAvailable} />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Mais ações de ${product.name}`}
          className="flex size-10 shrink-0 items-center justify-center rounded-md text-text-muted focus-ring transition-colors duration-fast hover:bg-surface-sunken hover:text-text"
        >
          <Ellipsis className="size-4" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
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
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}

export function ProductsScreen() {
  const { store, products, addOns, today } = useDashboard();
  const saveProduct = useDashboardStore((state) => state.saveProduct);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [show, setShow] = useState<Show>("all");
  const [editing, setEditing] = useState<Editing>(null);

  const attention = products.filter((product) => warningsOf(product).length > 0).length;
  const soldOut = products.filter((product) => !isOnSale(product, today)).length;
  const found = products.filter(
    (product) =>
      (type === "all" || product.type === type) &&
      (show !== "attention" || warningsOf(product).length > 0) &&
      (show !== "soldOut" || !isOnSale(product, today)) &&
      product.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const filtering = query.trim() !== "" || type !== "all" || show !== "all";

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
    setEditing({ product: copy });
    toast("Cópia criada. Ajuste o nome e coloque à venda.");
  };

  return (
    <Screen
      title="Produtos"
      actions={
        <Button onClick={() => setEditing({ product: null })}>
          <Plus aria-hidden />
          Novo produto
        </Button>
      }
    >
      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">Catálogo ({products.length})</TabsTrigger>
          <TabsTrigger value="addons">Adicionais ({addOns.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="products" className="flex flex-col gap-3">
          {products.length === 0 ? (
            <EmptyState
              icon={Flower2}
              title="Cadastre o primeiro produto"
              description="Com foto, nome e preço ele já aparece na vitrine e pode ser vendido."
              action={<Button onClick={() => setEditing({ product: null })}>Novo produto</Button>}
            />
          ) : (
            <>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar pelo nome"
                  aria-label="Buscar produtos"
                  className="sm:max-w-64"
                />
                <Select
                  value={type}
                  onChange={(event) => setType(event.target.value)}
                  aria-label="Filtrar por tipo"
                  className="sm:max-w-56"
                >
                  <option value="all">Todos os tipos</option>
                  {productTypes.map((item) => (
                    <option key={item} value={item}>
                      {productTypeLabel[item]}
                    </option>
                  ))}
                </Select>
                {attention + soldOut > 0 ? (
                  <div className="flex gap-2">
                    {attention > 0 ? (
                      <Chip
                        pressed={show === "attention"}
                        onClick={() => setShow(show === "attention" ? "all" : "attention")}
                      >
                        Com aviso ({attention})
                      </Chip>
                    ) : null}
                    {soldOut > 0 ? (
                      <Chip
                        pressed={show === "soldOut"}
                        onClick={() => setShow(show === "soldOut" ? "all" : "soldOut")}
                      >
                        Esgotados ({soldOut})
                      </Chip>
                    ) : null}
                  </div>
                ) : null}
              </div>
              {found.length === 0 ? (
                <EmptyState
                  icon={Flower2}
                  title="Nenhum produto encontrado"
                  description="Mude a busca ou os filtros para ver os outros produtos."
                  action={
                    filtering ? (
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setQuery("");
                          setType("all");
                          setShow("all");
                        }}
                      >
                        Limpar os filtros
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                  {found.map((product) => (
                    <ProductRow
                      key={product.id}
                      product={product}
                      today={today}
                      storeSlug={store.slug}
                      onEdit={() => setEditing({ product })}
                      onDuplicate={() => duplicate(product)}
                    />
                  ))}
                </ul>
              )}
            </>
          )}
        </TabsContent>
        <TabsContent value="addons">
          <Table>
            <TableHead>
              <tr>
                <TableHeader>Adicional</TableHeader>
                <TableHeader className="text-right">Preço</TableHeader>
              </tr>
            </TableHead>
            <TableBody>
              {addOns.map((addOn) => (
                <TableRow key={addOn.id}>
                  <TableCell className="font-semibold">{addOn.name}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatPrice(addOn.price)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
      <ProductForm
        open={editing !== null}
        storeId={store.id}
        product={editing?.product ?? null}
        products={products}
        addOns={addOns}
        onDone={() => setEditing(null)}
      />
    </Screen>
  );
}
