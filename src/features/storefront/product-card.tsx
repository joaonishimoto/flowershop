"use client";

import { Plus, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { MouseEvent } from "react";

import type { Product } from "@/data/schemas/product";
import { Button } from "@/design-system/components/button";
import { Rating } from "@/design-system/components/rating";
import { cn } from "@/lib/cn";
import { formatPriceShort } from "@/lib/format";

import type { CatalogCard } from "./catalog-look";
import { FlowerArt } from "./flower-art";
import { FLIGHT_PHOTO } from "./fly-to-cart";

type ProductCardProps = {
  product: Product;
  href: string;
  /** Level of the name in the page outline. */
  heading?: "h2" | "h3";
  /** False when an order placed now only arrives tomorrow. */
  arrivesToday?: boolean;
  /** Opens the product over the page. Without it, the card simply links to the product. */
  onOpen?: () => void;
  /** Puts the product in the cart as it is. Only offered when there is nothing to choose. */
  onAdd?: (event: MouseEvent<HTMLButtonElement>) => void;
  /**
   * "classic": price under the name and a full button. "tag": the price on a
   * tag over the photo and a lighter button. "story": a line about the product.
   */
  look?: CatalogCard;
  /** The page's highlight: drawn twice as big, with its line about the product. */
  featured?: boolean;
};

/** A plain click opens the product in place; a modified click still follows the link. */
function opensInPlace(event: MouseEvent): boolean {
  return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0);
}

function Flags({ product }: { product: Product }) {
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : 0;
  if (!product.tag && discount <= 0) return null;
  const pill = "rounded-pill px-2.5 py-1 text-caption font-bold";
  return (
    <span className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5">
      {product.tag ? (
        <span
          className={cn(
            pill,
            product.bestSeller ? "bg-accent-solid text-on-accent-solid" : "bg-bg text-brand-text",
          )}
        >
          {product.tag}
        </span>
      ) : null}
      {discount > 0 ? (
        <span className={cn(pill, "bg-text text-text-inverse")}>
          <span aria-hidden>-{discount}%</span>
          <span className="sr-only">{discount}% de desconto</span>
        </span>
      ) : null}
    </span>
  );
}

/** Catalogue card: photo, score, price of the first size and one action. */
export function ProductCard({
  product,
  href,
  heading: Heading = "h3",
  arrivesToday = true,
  onOpen,
  onAdd,
  look = "classic",
  featured = false,
}: ProductCardProps) {
  const priceTag = look === "tag";
  const story = look === "story" || featured;
  const hasChoices = product.sizes.length > 1;
  const today = arrivesToday && product.sameDayDelivery;
  const open = (event: MouseEvent) => {
    if (!onOpen || !opensInPlace(event)) return;
    event.preventDefault();
    onOpen();
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-md border border-border bg-surface">
      <div
        {...{ [FLIGHT_PHOTO]: "" }}
        className={cn(
          "relative overflow-hidden bg-surface-sunken",
          // The highlight's photo fills the room of two rows instead of keeping the card's shape.
          featured
            ? "min-h-(--c-featured-photo-min-height) flex-1"
            : "aspect-(--c-product-photo-ratio)",
        )}
      >
        {product.image ? (
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes={
              featured
                ? "(max-width: 768px) 100vw, 50vw"
                : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            }
            className="object-cover transition-transform duration-slower ease-soft group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <FlowerArt seed={product.id} />
        )}
        <Flags product={product} />
        {priceTag ? (
          <span className="absolute top-2.5 right-2.5 flex flex-col items-end rounded-(--c-price-tag-radius) border border-dashed border-border-strong bg-surface px-2.5 py-1 text-right shadow-sm">
            {hasChoices ? <span className="text-caption text-text-muted">a partir de</span> : null}
            <strong className="text-body-sm font-bold tabular-nums">
              {formatPriceShort(product.price)}
            </strong>
          </span>
        ) : null}
        {product.available ? null : (
          <span className="absolute inset-0 flex items-center justify-center bg-overlay">
            <span className="rounded-pill bg-surface px-3 py-1 text-body-sm font-semibold text-text">
              Esgotado
            </span>
          </span>
        )}
      </div>
      <div className={cn("flex flex-col px-3 pt-3 pb-3.5 sm:px-4 sm:pb-4", !featured && "flex-1")}>
        {product.kind ? (
          <p className="text-caption font-semibold text-accent-text">{product.kind}</p>
        ) : null}
        <Heading
          className={cn(
            "mt-1 font-heading",
            featured ? "text-heading sm:text-title" : "text-subheading sm:text-heading",
          )}
        >
          <Link
            href={href}
            onClick={open}
            className="rounded-sm focus-ring after:absolute after:inset-0"
          >
            {product.name}
          </Link>
        </Heading>
        {product.rating !== undefined ? (
          <Rating value={product.rating} count={product.reviewCount} className="mt-1.5" />
        ) : null}
        {story && product.description ? (
          <p
            className={cn(
              "mt-1.5 text-body-sm text-text-muted",
              featured ? "line-clamp-3 sm:text-body" : "line-clamp-2",
            )}
          >
            {product.description}
          </p>
        ) : null}
        <p className={cn("mt-2.5 flex flex-wrap items-baseline gap-x-2", priceTag && "sr-only")}>
          <strong className="text-subheading font-bold tabular-nums sm:text-heading">
            {formatPriceShort(product.price)}
          </strong>
          {product.compareAtPrice ? (
            <s className="text-body-sm text-text-muted">
              <span className="sr-only">Preço anterior: </span>
              {formatPriceShort(product.compareAtPrice)}
            </s>
          ) : null}
          {product.sizes[0]?.detail && hasChoices ? (
            <span className="text-body-sm text-text-muted">{product.sizes[0].detail}</span>
          ) : null}
        </p>
        {product.available ? (
          <p
            className={cn(
              "mt-1.5 flex items-center gap-1.5 text-caption font-semibold sm:text-body-sm",
              today ? "text-whatsapp-text" : "text-text-muted",
            )}
          >
            <Truck className="size-4" aria-hidden />
            {today ? "Chega hoje" : "Chega amanhã cedo"}
          </p>
        ) : null}
        {onOpen || onAdd ? (
          <div className="relative mt-auto pt-3.5">
            <Button
              variant={priceTag ? "secondary" : "primary"}
              className="w-full px-2"
              disabled={!product.available}
              onClick={hasChoices || !onAdd ? onOpen : onAdd}
            >
              {!product.available ? (
                "Esgotado"
              ) : hasChoices || !onAdd ? (
                "Escolher tamanho"
              ) : (
                <>
                  <Plus aria-hidden />
                  Adicionar à cesta
                </>
              )}
              <span className="sr-only">: {product.name}</span>
            </Button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
