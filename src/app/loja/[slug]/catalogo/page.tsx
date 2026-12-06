import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { listProducts } from "@/data/products";
import { Skeleton } from "@/design-system/components/skeleton";
import { PageContainer } from "@/features/shell/page-container";
import { CatalogBrowser } from "@/features/storefront/catalog-browser";
import { resolveCurrentStore } from "@/lib/current-store";

export const metadata: Metadata = { title: "Catálogo" };

function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="flex flex-col gap-3">
          <Skeleton className="aspect-4/5 w-full rounded-lg" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export default async function CatalogPage({ params }: PageProps<"/loja/[slug]/catalogo">) {
  const { slug } = await params;
  const current = await resolveCurrentStore(slug);
  if (!current) notFound();

  const products = await listProducts(current.store.id);

  return (
    <PageContainer className="flex flex-col gap-6">
      <h1 className="font-heading text-title font-semibold">Catálogo</h1>
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogBrowser products={products} slug={slug} />
      </Suspense>
    </PageContainer>
  );
}
