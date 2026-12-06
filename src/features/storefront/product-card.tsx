import { Flower2, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { Product } from "@/data/schemas/product";
import { Badge } from "@/design-system/components/badge";
import { formatPrice } from "@/lib/format";

type ProductCardProps = { product: Product; href: string };

/** Catalogue card. The whole card is one link, so it is one stop for the keyboard. */
export function ProductCard({ product, href }: ProductCardProps) {
  return (
    <article className="group relative flex flex-col gap-3">
      <div className="relative aspect-4/5 overflow-hidden rounded-lg bg-brand-subtle">
        {product.image ? (
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-slow ease-standard group-hover:scale-105"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-brand-text">
            <Flower2 className="size-12" strokeWidth={1} aria-hidden />
          </span>
        )}
        {product.tag ? (
          <Badge tone="accent" className="absolute top-3 left-3">
            {product.tag}
          </Badge>
        ) : null}
        {product.available ? null : (
          <span className="absolute inset-0 flex items-center justify-center bg-overlay text-body-sm font-semibold text-text-inverse">
            Esgotado
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-heading text-subheading font-semibold">
          <Link href={href} className="rounded-sm focus-ring after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold">{formatPrice(product.price)}</span>
          {product.compareAtPrice ? (
            <s className="text-body-sm text-text-muted">
              <span className="sr-only">Preço anterior: </span>
              {formatPrice(product.compareAtPrice)}
            </s>
          ) : null}
        </p>
        {product.sameDayDelivery && product.available ? (
          <p className="flex items-center gap-1 text-body-sm text-success">
            <Zap className="size-3.5" aria-hidden />
            Entrega hoje
          </p>
        ) : null}
      </div>
    </article>
  );
}
