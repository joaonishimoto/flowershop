"use client";

import Image from "next/image";

import type { StorefrontImage } from "@/data/schemas/storefront";
import { formatCount } from "@/lib/format";

import { inCategory } from "./categories";
import { useStorefront } from "./storefront-provider";
import { scrollToCatalog, useStorefrontUi } from "./storefront-ui-store";

function CategoryButton({
  name,
  image,
  count,
  pressed,
  onClick,
}: {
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
      className="group flex w-(--c-category-width) shrink-0 snap-start flex-col items-center rounded-md text-center text-body-sm font-semibold focus-ring md:w-auto md:shrink"
    >
      <span className="relative mb-2.5 block aspect-square w-full max-w-24 overflow-hidden rounded-full border-2 border-transparent bg-surface-sunken ring-2 ring-transparent transition-[translate,box-shadow] duration-slow ease-soft group-hover:-translate-y-1 group-aria-pressed:ring-accent-text">
        <Image src={image.src} alt="" fill sizes="96px" className="object-cover" />
      </span>
      {name}
      <span className="text-caption font-normal text-text-muted">
        {formatCount(count, "item", "itens")}
      </span>
    </button>
  );
}

/** Round photos of each category. Choosing one filters the catalogue below. */
export function CategoryRow() {
  const { content, products } = useStorefront();
  const categoryId = useStorefrontUi((state) => state.categoryId);
  const setCategory = useStorefrontUi((state) => state.setCategory);
  const everything = content.hero[0]?.image ?? content.categories[0].image;

  const choose = (id: string | null) => {
    setCategory(id);
    scrollToCatalog();
  };

  return (
    <section aria-label="Categorias">
      <div className="mx-auto -mb-2 scrollbar-none flex max-w-(--c-category-row-width) snap-x gap-3.5 overflow-x-auto px-1 pt-1 pb-2 md:grid md:auto-cols-fr md:grid-flow-col md:overflow-visible">
        <CategoryButton
          name="Tudo"
          image={products.find((product) => product.image)?.image ?? everything}
          count={products.length}
          pressed={categoryId === null}
          onClick={() => choose(null)}
        />
        {content.categories.map((category) => (
          <CategoryButton
            key={category.id}
            name={category.name}
            image={category.image}
            count={products.filter((product) => inCategory(product, category)).length}
            pressed={categoryId === category.id}
            onClick={() => choose(category.id)}
          />
        ))}
      </div>
    </section>
  );
}
