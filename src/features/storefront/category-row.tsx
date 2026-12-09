"use client";

import Image from "next/image";

import type { StorefrontImage } from "@/data/schemas/storefront";
import { formatCount } from "@/lib/format";

import { cn } from "@/lib/cn";

import { inCategory } from "./categories";
import { useSiteVariant } from "./site-store";
import { useStorefront } from "./storefront-provider";
import { scrollToCatalog, useStorefrontUi } from "./storefront-ui-store";

function CategoryButton({
  name,
  image,
  count,
  pressed,
  tiles,
  onClick,
}: {
  /** Square photos with the name on the left, in place of round ones. */
  tiles: boolean;
  name: string;
  image: StorefrontImage;
  count: number;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "group flex shrink-0 snap-start flex-col rounded-md text-body-sm font-semibold focus-ring md:w-auto md:shrink",
        tiles ? "w-32 items-start text-left" : "w-(--c-category-width) items-center text-center",
      )}
    >
      <span
        className={cn(
          "relative mb-2.5 block aspect-square w-full overflow-hidden border-2 border-transparent bg-surface-sunken ring-2 ring-transparent transition-[translate,box-shadow] duration-slow ease-soft group-hover:-translate-y-1 group-aria-pressed:ring-accent-text",
          tiles ? "rounded-md" : "max-w-24 rounded-pill",
        )}
      >
        <Image
          src={image.src}
          alt=""
          fill
          sizes={tiles ? "200px" : "96px"}
          className="object-cover"
        />
      </span>
      {name}
      <span className="text-caption font-normal text-text-muted">
        {formatCount(count, "item", "itens")}
      </span>
    </button>
  );
}

/** Shown when the store has no photo to stand for "everything". */
const fallbackPhoto = { src: "/photos/fachada.webp", alt: "" };

/** A photo for each category, round or square as the shop chose. Choosing one filters the catalogue below. */
export function CategoryRow() {
  const { storeId, content, products } = useStorefront();
  const tiles = useSiteVariant(storeId, "categories") === "tiles";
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
      <div
        className={cn(
          "mx-auto -mb-2 scrollbar-none flex snap-x gap-3.5 overflow-x-auto px-1 pt-1 pb-2 md:grid md:auto-cols-fr md:grid-flow-col md:overflow-visible",
          tiles ? "" : "max-w-(--c-category-row-width)",
        )}
      >
        <CategoryButton
          tiles={tiles}
          name="Tudo"
          image={products.find((product) => product.image)?.image ?? everything}
          count={products.length}
          pressed={categoryId === null}
          onClick={() => choose(null)}
        />
        {content.categories.map((category) => (
          <CategoryButton
            key={category.id}
            tiles={tiles}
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
      </div>
    </section>
  );
}
