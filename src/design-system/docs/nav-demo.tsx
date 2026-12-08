"use client";

import { ClipboardList, Flower2, House, Scissors, Users } from "lucide-react";

import { Nav } from "@/features/shell/app-shell";

/** The side navigation split into titled sections. */
export function NavSectionsDemo() {
  return (
    <div className="flex w-(--c-sidebar-width) max-w-full rounded-lg border border-border bg-surface p-3">
      <Nav
        label="Exemplo de navegação"
        items={[
          { href: "#inicio", label: "Início", icon: House },
          {
            href: "#pedidos",
            label: "Pedidos",
            icon: ClipboardList,
            section: "Dia a dia",
            count: { value: 3, label: "novos" },
          },
          { href: "#bancada", label: "Bancada", icon: Scissors, section: "Dia a dia" },
          { href: "#produtos", label: "Produtos", icon: Flower2, section: "Loja" },
          { href: "#clientes", label: "Clientes", icon: Users, section: "Loja" },
        ]}
      />
    </div>
  );
}
