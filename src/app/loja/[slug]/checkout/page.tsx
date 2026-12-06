import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageContainer } from "@/features/shell/page-container";
import { CheckoutForm } from "@/features/storefront/checkout-form";
import { loadStorefrontData } from "@/features/storefront/storefront-data";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Finalizar pedido" };

export default async function CheckoutPage({ params }: PageProps<"/loja/[slug]/checkout">) {
  const { slug } = await params;
  const data = await loadStorefrontData(slug);
  if (!data) notFound();

  return (
    <PageContainer className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href={routes.cart(slug)}
          className="inline-flex items-center gap-1 self-start rounded-sm text-body-sm text-text-muted focus-ring hover:text-text"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Voltar para a cesta
        </Link>
        <h1 className="font-heading text-title font-semibold">Finalizar pedido</h1>
      </div>
      <CheckoutForm {...data} />
    </PageContainer>
  );
}
