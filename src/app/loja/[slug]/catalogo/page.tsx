import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageContainer } from "@/features/shell/page-container";
import { Catalog } from "@/features/storefront/catalog";
import { resolveCurrentStore } from "@/lib/current-store";

export const metadata: Metadata = { title: "Catálogo" };

export default async function CatalogPage({ params }: PageProps<"/loja/[slug]/catalogo">) {
  const { slug } = await params;
  if (!(await resolveCurrentStore(slug))) notFound();

  return (
    <PageContainer className="flex flex-col gap-5">
      <h1 className="font-heading text-section">Catálogo</h1>
      <Catalog productHeading="h2" />
    </PageContainer>
  );
}
