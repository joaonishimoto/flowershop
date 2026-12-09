"use client";

import Image from "next/image";
import type { CSSProperties } from "react";

import type { StorefrontImage } from "@/data/schemas/storefront";
import { formatCount } from "@/lib/format";

import { cn } from "@/lib/cn";

import { inCategory } from "./categories";
import { Reveal } from "./reveal";
import type { SiteVariant } from "./site-options";
import { useSiteVariant } from "./site-store";
import { useStorefront } from "./storefront-provider";
import { scrollToCatalog, useStorefrontUi } from "./storefront-ui-store";

type Look = SiteVariant<"categories">;

/** Each look's button, photo frame and label. */
const looks: Record<Look, { button: string; frame: string; label?: string; sizes: string }> = {
  circles: {
    button: "w-(--c-category-width) items-center text-center",
    frame: "max-w-24 rounded-pill bg-transparent p-(--c-story-ring-width)",
    sizes: "96px",
  },
  tiles: {
    button: "w-40 items-start text-left md:w-auto",
    frame: "aspect-4/5 rounded-lg",
    label:
      "absolute inset-x-0 bottom-0 bg-linear-to-t from-text/70 to-transparent p-3 pt-8 text-bg",
    sizes: "240px",
  },
  arches: {
    button: "w-(--c-arch-width) items-center text-center md:w-auto",
    frame: "aspect-3/4 rounded-t-full border-4 border-surface shadow-md",
    sizes: "200px",
  },
  polaroids: {
    button: "w-(--c-polaroid-width) items-center text-center md:w-auto",
    frame:
      "aspect-square rounded-sm border-(length:--c-postcard-border) border-b-(length:--c-polaroid-chin) border-surface bg-surface shadow-md",
    sizes: "200px",
  },
  tags: {
    button: "items-center",
    frame: "",
    sizes: "40px",
  },
};

/** Tilts that make the Polaroides look pinned by hand. */
const polaroidTilts = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "rotate-0"];

function CategoryButton({
  name,
  image,
  count,
  pressed,
  look,
  index,
  onClick,
}: {
  look: Look;
  index: number;
  name: string;
  image: StorefrontImage;
  count: number;
  pressed: boolean;
  onClick: () => void;
}) {
  const style = looks[look];
  const counted = formatCount(count, "item", "itens");
  const delay = { "--c-stagger-index": index } as CSSProperties;

  if (look === "tags") {
    return (
      <button
        type="button"
        aria-pressed={pressed}
        onClick={onClick}
        style={delay}
        className="group flex shrink-0 reveal-rise snap-start items-center gap-2.5 rounded-pill border border-border bg-surface py-1.5 pr-4 pl-1.5 text-body-sm font-semibold focus-ring transition-colors duration-base hover:animate-swing hover:border-border-strong aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-on-brand"
      >
        <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-surface-sunken">
          <Image src={image.src} alt="" fill sizes={style.sizes} className="object-cover" />
        </span>
        <span className="flex flex-col items-start">
          {name}
          <span className="text-caption font-normal opacity-75">{counted}</span>
        </span>
        <span
          aria-hidden
          className="ml-1 size-(--c-label-hole) rounded-full border border-current opacity-50"
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      style={delay}
      className={cn(
        "group flex shrink-0 reveal-rise snap-start flex-col rounded-md text-body-sm font-semibold focus-ring md:shrink",
        style.button,
      )}
    >
      <span
        className={cn(
          "relative mb-2.5 block w-full transition-[translate,rotate,box-shadow] duration-slow ease-soft group-hover:-translate-y-1",
          look === "polaroids" && polaroidTilts[index % polaroidTilts.length],
          look === "polaroids" && "group-hover:rotate-0 group-aria-pressed:rotate-0",
          look === "circles" ? "max-w-24" : null,
        )}
      >
        {look === "circles" ? (
          <span
            aria-hidden
            className="absolute inset-0 rounded-pill bg-conic from-brand via-accent-solid to-brand opacity-40 transition-opacity duration-slow group-hover:opacity-100 group-aria-pressed:animate-spin-slow group-aria-pressed:opacity-100"
          />
        ) : null}
        <span
          className={cn(
            "relative block aspect-square w-full overflow-hidden bg-surface-sunken ring-2 ring-transparent group-aria-pressed:ring-accent-text",
            style.frame,
          )}
        >
          <span
            className={cn(
              "relative block size-full overflow-hidden",
              look === "circles" && "rounded-pill border-2 border-bg",
            )}
          >
            <Image
              src={image.src}
              alt=""
              fill
              sizes={style.sizes}
              className="object-cover transition-[scale] duration-slower ease-soft group-hover:scale-110"
            />
          </span>
          {style.label ? (
            <span className={cn("flex flex-col", style.label)}>
              {name}
              <span className="text-caption font-normal opacity-85">{counted}</span>
            </span>
          ) : null}
        </span>
      </span>
      {style.label ? null : (
        <>
          <span
            className={look === "polaroids" || look === "arches" ? "font-heading text-body" : ""}
          >
            {name}
          </span>
          <span className="text-caption font-normal text-text-muted">{counted}</span>
        </>
      )}
    </button>
  );
}

/** Shown when the store has no photo to stand for "everything". */
const fallbackPhoto = { src: "/photos/fachada.webp", alt: "" };

/** A photo for each category, in the look the shop chose. Choosing one filters the catalogue below. */
export function CategoryRow() {
  const { storeId, content, products } = useStorefront();
  const look = useSiteVariant(storeId, "categories");
  const categoryId = useStorefrontUi((state) => state.categoryId);
  const setCategory = useStorefrontUi((state) => state.setCategory);
  const everything =
    content.hero[0]?.image ?? products.find((product) => product.image)?.image ?? fallbackPhoto;

  const choose = (id: string | null) => {
    setCategory(id);
    scrollToCatalog();
  };

  if (content.categories.length === 0) return null;

  return (
    <section aria-label="Categorias">
      <Reveal
        className={cn(
          "mx-auto -mb-2 scrollbar-none flex snap-x gap-3.5 overflow-x-auto px-1 pt-1 pb-2",
          look === "tags"
            ? "md:flex-wrap md:justify-center md:overflow-visible"
            : "md:grid md:auto-cols-fr md:grid-flow-col md:overflow-visible",
          look === "circles" && "max-w-(--c-category-row-width)",
          look === "polaroids" && "gap-5 pt-3",
        )}
      >
        <CategoryButton
          look={look}
          index={0}
          name="Tudo"
          image={products.find((product) => product.image)?.image ?? everything}
          count={products.length}
          pressed={categoryId === null}
          onClick={() => choose(null)}
        />
        {content.categories.map((category, position) => (
          <CategoryButton
            key={category.id}
            look={look}
            index={position + 1}
            name={category.name}
            image={
              category.image ??
              products.find((product) => product.image && inCategory(product, category))?.image ??
              everything
            }
            count={products.filter((product) => inCategory(product, category)).length}
            pressed={categoryId === category.id}
            onClick={() => choose(category.id)}
          />
        ))}
      </Reveal>
    </section>
  );
}
