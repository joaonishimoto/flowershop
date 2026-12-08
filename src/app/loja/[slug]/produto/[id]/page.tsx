import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getProduct, listProducts } from "@/data/products";
import { listStores } from "@/data/stores";
import { PageContainer } from "@/features/shell/page-container";
import { ProductDetail } from "@/features/storefront/product-detail";
import { RelatedCard } from "@/features/storefront/related-card";
import { loadStorefrontData } from "@/features/storefront/storefront-data";
import { resolveCurrentStore } from "@/lib/current-store";
import { categoryOf, inCategory } from "@/lib/categories";
import { routes } from "@/lib/routes";

type Props = PageProps<"/loja/[slug]/produto/[id]">;

export async function generateStaticParams() {
  const stores = await listStores();
  const perStore = await Promise.all(
    stores.map(async (store) =>
      (await listProducts(store.id)).map((product) => ({ slug: store.slug, id: product.id })),
    ),
  );
  return perStore.flat();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, id } = await params;
  const current = await resolveCurrentStore(slug);
  const product = current ? await getProduct(current.store.id, id) : null;
  if (!product) return { title: "Produto não encontrado" };
  return { title: product.name, description: product.description };
}

export default async function ProductPage({ params }: Props) {
  const { slug, id } = await params;
  const data = await loadStorefrontData(slug);
  const product = data?.products.find((item) => item.id === id);
  if (!data || !product) notFound();

  const category = categoryOf(product, data.content.categories);
  const related = data.products
    .filter(
      (item) =>
        item.id !== product.id &&
        item.available &&
        (category ? inCategory(item, category) : item.type === product.type),
    )
    .slice(0, 4);

  return (
    <PageContainer className="flex flex-col gap-8 lg:gap-16">
      <div className="flex flex-col gap-6">
        <nav
          aria-label="Você está em"
          className="flex items-center gap-1 text-body-sm text-text-muted"
        >
          <Link href={routes.catalog(slug)} className="rounded-sm focus-ring hover:text-text">
            Catálogo
          </Link>
          {category ? (
            <>
              <ChevronRight className="size-4" aria-hidden />
              <span>{category.name}</span>
            </>
          ) : null}
        </nav>

        <ProductDetail
          product={product}
          heading="h1"
          className="overflow-hidden rounded-lg border border-border bg-bg"
        />
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="parecidos" className="flex flex-col gap-6">
          <h2 id="parecidos" className="font-heading text-title">
            Você também pode gostar
          </h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-6">
            {related.map((item) => (
              <li key={item.id}>
                <RelatedCard product={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PageContainer>
  );
}
