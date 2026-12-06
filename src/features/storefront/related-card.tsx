"use client";

import type { Product } from "@/data/schemas/product";
import { routes } from "@/lib/routes";
import { sameDayWindow } from "@/lib/store-hours";
import { useNow } from "@/lib/use-now";

import { ProductCard } from "./product-card";
import { useStorefront } from "./storefront-provider";

/** A product suggested beside another one: the card alone, linking to its page. */
export function RelatedCard({ product }: { product: Product }) {
  const { slug, delivery } = useStorefront();
  const now = useNow();
  return (
    <ProductCard
      product={product}
      href={routes.product(slug, product.id)}
      arrivesToday={now ? sameDayWindow(now, delivery).today : true}
    />
  );
}
