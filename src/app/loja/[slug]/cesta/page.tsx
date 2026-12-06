import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageContainer } from "@/features/shell/page-container";
import { CartView } from "@/features/storefront/cart-view";
import { loadStorefrontData } from "@/features/storefront/storefront-data";

export const metadata: Metadata = { title: "Cesta" };

export default async function CartPage({ params }: PageProps<"/loja/[slug]/cesta">) {
  const { slug } = await params;
  const data = await loadStorefrontData(slug);
  if (!data) notFound();

  return (
    <PageContainer className="flex flex-col gap-6">
      <h1 className="font-heading text-title font-semibold">Sua cesta</h1>
      <CartView {...data} />
    </PageContainer>
  );
}
