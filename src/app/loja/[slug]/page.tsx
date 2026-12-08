import { notFound } from "next/navigation";

import { Catalog } from "@/features/storefront/catalog";
import { CatalogIntro } from "@/features/storefront/catalog-intro";
import { CategoryRow } from "@/features/storefront/category-row";
import { Faq } from "@/features/storefront/faq";
import { HeroCarousel } from "@/features/storefront/hero-carousel";
import { HowItWorks } from "@/features/storefront/how-it-works";
import { Perks, QuizTeaser } from "@/features/storefront/quiz-teaser";
import { Reviews } from "@/features/storefront/reviews";
import { Fold, FoldsAfter } from "@/features/storefront/page-folds";
import { loadStorefrontData } from "@/features/storefront/storefront-data";
import { CATALOG_ID } from "@/features/storefront/storefront-ui-store";
import { Visit } from "@/features/storefront/visit";

export default async function StorefrontHomePage({ params }: PageProps<"/loja/[slug]">) {
  const { slug } = await params;
  const data = await loadStorefrontData(slug);
  if (!data) notFound();

  const { content } = data;

  return (
    <>
      <div className="mx-auto flex w-full max-w-content flex-col px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 pt-4 lg:pt-6">
          <HeroCarousel />
          <Fold id="quiz">
            <QuizTeaser />
          </Fold>
          <Fold id="perks">
            <Perks />
          </Fold>
        </div>

        <Fold id="categories">
          <div className="pt-8 lg:pt-12">
            <CategoryRow />
          </div>
        </Fold>

        <section
          id={CATALOG_ID}
          aria-labelledby="catalogo-titulo"
          className="flex scroll-mt-(--c-header-height) flex-col gap-5 pt-12 pb-14 lg:pt-20 lg:pb-20"
        >
          <CatalogIntro headingId="catalogo-titulo" />
          <Catalog />
        </section>
      </div>
      <FoldsAfter
        folds={{
          howItWorks: <HowItWorks content={content} storeName={data.storeName} />,
          reviews: <Reviews content={content} storeName={data.storeName} />,
          visit: <Visit />,
          faq: <Faq />,
        }}
      />
    </>
  );
}
