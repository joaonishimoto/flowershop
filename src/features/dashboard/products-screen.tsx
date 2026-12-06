"use client";

import { Flower2, Plus } from "lucide-react";
import { useState } from "react";

import { productTypeLabel, productTypes, type Product } from "@/data/schemas/product";
import { Badge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { Input } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/design-system/components/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/components/tabs";
import { formatCount, formatPrice } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { ProductForm } from "./product-form";
import { Screen } from "./screen";

type Editing = { product: Product | null } | null;

export function ProductsScreen() {
  const { store, products, addOns } = useDashboard();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [editing, setEditing] = useState<Editing>(null);

  const found = products.filter(
    (product) =>
      (type === "all" || product.type === type) &&
      product.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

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
          <div className="flex flex-col gap-2 sm:flex-row">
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
          </div>
          {found.length === 0 ? (
            <EmptyState
              icon={Flower2}
              title="Nenhum produto encontrado"
              description="Mude a busca ou o filtro, ou cadastre um produto novo."
              action={
                <Button variant="secondary" onClick={() => setEditing({ product: null })}>
                  Novo produto
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHead>
                <tr>
                  <TableHeader>Produto</TableHeader>
                  <TableHeader>Tipo</TableHeader>
                  <TableHeader>Tamanhos</TableHeader>
                  <TableHeader>Situação</TableHeader>
                  <TableHeader className="text-right">A partir de</TableHeader>
                </tr>
              </TableHead>
              <TableBody>
                {found.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setEditing({ product })}
                        className="rounded-sm font-semibold underline-offset-4 focus-ring hover:underline"
                        aria-label={`Editar ${product.name}`}
                      >
                        {product.name}
                      </button>
                      {product.bestSeller ? (
                        <span className="text-text-muted"> · mais vendido</span>
                      ) : null}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-text-muted">
                      {productTypeLabel[product.type]}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-text-muted">
                      {product.bundleItems
                        ? `Pacote · ${formatCount(product.bundleItems.length, "item", "itens")}`
                        : product.sizes.length > 0
                          ? product.sizes.map((size) => size.label).join(", ")
                          : "Único"}
                    </TableCell>
                    <TableCell>
                      <Badge tone={product.available ? "success" : "neutral"}>
                        {product.available ? "À venda" : "Esgotado"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatPrice(product.price)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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
