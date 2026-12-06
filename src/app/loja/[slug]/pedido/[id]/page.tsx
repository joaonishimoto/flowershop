import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/design-system/components/skeleton";
import { PageContainer } from "@/features/shell/page-container";
import { OrderTracking } from "@/features/storefront/order-tracking";
import { resolveCurrentStore } from "@/lib/current-store";

export const metadata: Metadata = { title: "Seu pedido" };

export default async function OrderPage({ params }: PageProps<"/loja/[slug]/pedido/[id]">) {
  const { slug } = await params;
  const current = await resolveCurrentStore(slug);
  if (!current) notFound();

  return (
    <PageContainer>
      {/* The order lives in the browser for now, so it is read on the client. */}
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <OrderTracking storeId={current.store.id} slug={slug} />
      </Suspense>
    </PageContainer>
  );
}
