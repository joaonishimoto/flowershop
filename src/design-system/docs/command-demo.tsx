"use client";

import { ClipboardList, Flower2, Wallet } from "lucide-react";
import { useState } from "react";

import { Button } from "@/design-system/components/button";
import { CommandPalette } from "@/design-system/components/command-palette";

/** The ⌘K search, opened by a button so it can be tried here. */
export function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("ro");
  const all = [
    { group: "Páginas", id: "caixa", leading: <Wallet />, title: "Caixa" },
    {
      group: "Pedidos",
      id: "1032",
      leading: <ClipboardList />,
      title: "Nº 1032 · Rosa Lima",
      detail: "Novo",
    },
    {
      group: "Produtos",
      id: "rosas",
      leading: <Flower2 />,
      title: "Rosas Vermelhas",
      detail: "R$ 237,00",
    },
  ];
  const found = all.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()));
  const groups = ["Páginas", "Pedidos", "Produtos"].map((label) => ({
    label,
    items: found
      .filter((item) => item.group === label)
      .map((item) => ({ ...item, onSelect: () => setQuery("") })),
  }));
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Abrir a busca
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        query={query}
        onQueryChange={setQuery}
        placeholder="Buscar pedido, cliente ou produto"
        groups={groups}
        empty="Nada encontrado."
        hint="Digite o número do pedido, o nome de um cliente ou de um produto."
      />
    </>
  );
}
