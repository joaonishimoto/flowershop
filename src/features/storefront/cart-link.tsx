"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";

import { useHydrated } from "@/lib/use-hydrated";

import { useCartLines } from "./cart-store";

export function CartLink({ storeId, href }: { storeId: string; href: string }) {
  const lines = useCartLines(storeId);
  const hydrated = useHydrated();
  const count = hydrated ? lines.reduce((sum, line) => sum + line.quantity, 0) : 0;

  return (
    <Link
      href={href}
      aria-label={count > 0 ? `Cesta, ${count} ${count === 1 ? "item" : "itens"}` : "Cesta vazia"}
      className="relative flex size-(--c-control-height-md) items-center justify-center rounded-md text-text focus-ring transition-colors duration-fast hover:bg-surface-sunken"
    >
      <ShoppingBag className="size-5" aria-hidden />
      {count > 0 ? (
        <span
          aria-hidden
          className="absolute top-0.5 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-pill bg-brand px-1 text-caption font-semibold text-on-brand"
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
