import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CatalogBrowser } from "@/features/storefront/catalog-browser";
import { CategoryRow } from "@/features/storefront/category-row";
import { HeroCarousel } from "@/features/storefront/hero-carousel";
import { Perks, QuizTeaser } from "@/features/storefront/quiz-teaser";
import { loadStorefrontData } from "@/features/storefront/storefront-data";
import { CATALOG_ID } from "@/features/storefront/storefront-ui-store";

export default async function StorefrontHomePage({ params }: PageProps<"/loja/[slug]">) {
  const { slug } = await params;
  const data = await loadStorefrontData(slug);
  if (!data) notFound();

  const { content, products } = data;

  return (
    <div className="mx-auto flex w-full max-w-content flex-col px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 pt-4 lg:pt-6">
        <HeroCarousel />
        <QuizTeaser />
        <Perks />
      </div>

      <div className="pt-8 lg:pt-12">
        <CategoryRow />
      </div>

      <section
        id={CATALOG_ID}
        aria-labelledby="catalogo-titulo"
        className="flex scroll-mt-(--c-header-height) flex-col gap-6 py-12 lg:py-20"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="catalogo-titulo" className="font-heading text-section">
            {content.catalog.title}
          </h2>
          <p className="max-w-prose text-text-muted lg:max-w-1/2">{content.catalog.text}</p>
        </div>
        <Suspense>
          <CatalogBrowser products={products} slug={slug} />
        </Suspense>
      </section>
    </div>
  );
}
