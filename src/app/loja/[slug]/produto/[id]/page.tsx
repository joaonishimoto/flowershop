import { ChevronRight, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getProduct, listProducts } from "@/data/products";
import { occasionLabel, productTypeLabel } from "@/data/schemas/product";
import { getDeliveryConfig, listAddOns } from "@/data/store-config";
import { listStores } from "@/data/stores";
import { Alert } from "@/design-system/components/alert";
import { Badge } from "@/design-system/components/badge";
import { PageContainer } from "@/features/shell/page-container";
import { FlowerArt } from "@/features/storefront/flower-art";
import { ProductCard } from "@/features/storefront/product-card";
import { ProductPurchase } from "@/features/storefront/product-purchase";
import { resolveCurrentStore } from "@/lib/current-store";
import { formatPrice } from "@/lib/format";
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
  const current = await resolveCurrentStore(slug);
  if (!current) notFound();

  const { store } = current;
  const product = await getProduct(store.id, id);
  if (!product) notFound();

  const [addOns, delivery, products] = await Promise.all([
    listAddOns(store.id),
    getDeliveryConfig(store.id),
    listProducts(store.id),
  ]);
  const related = products
    .filter((item) => item.id !== product.id && item.type === product.type && item.available)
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
          <ChevronRight className="size-4" aria-hidden />
          <span>{productTypeLabel[product.type]}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div className="aspect-4/5 overflow-hidden rounded-lg lg:sticky lg:top-24 lg:self-start">
            <FlowerArt seed={product.id} />
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col items-start gap-3">
              {product.tag ? <Badge tone="accent">{product.tag}</Badge> : null}
              <h1 className="font-heading text-title font-semibold text-balance">{product.name}</h1>
              <p className="flex flex-wrap items-baseline gap-x-2 text-heading">
                <span className="font-semibold">
                  {product.sizes.length > 1 ? (
                    <span className="text-body font-normal text-text-muted">a partir de </span>
                  ) : null}
                  {formatPrice(product.price)}
                </span>
                {product.compareAtPrice ? (
                  <s className="text-body text-text-muted">
                    <span className="sr-only">Preço anterior: </span>
                    {formatPrice(product.compareAtPrice)}
                  </s>
                ) : null}
              </p>
              <p className="max-w-prose text-text-muted">{product.description}</p>
              {product.occasions.length > 0 ? (
                <ul className="flex flex-wrap gap-2" aria-label="Ocasiões">
                  {product.occasions.map((occasion) => (
                    <li key={occasion}>
                      <Badge>{occasionLabel[occasion]}</Badge>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            {product.available ? (
              <p className="flex items-center gap-2 text-body-sm">
                <Truck className="size-4 text-success" aria-hidden />
                {product.sameDayDelivery
                  ? `Entrega hoje para pedidos até ${delivery.sameDayCutoffHour}h. Você escolhe dia e turno no checkout.`
                  : "Feito sob encomenda: entrega a partir de amanhã."}
              </p>
            ) : (
              <Alert tone="warning" title="Esgotado no momento">
                As flores deste arranjo estão fora de estação. Veja opções parecidas abaixo.
              </Alert>
            )}

            <ProductPurchase product={product} addOns={addOns} slug={slug} />
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="parecidos" className="flex flex-col gap-6">
          <h2 id="parecidos" className="font-heading text-title font-semibold">
            Você também pode gostar
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {related.map((item) => (
              <li key={item.id}>
                <ProductCard product={item} href={routes.product(slug, item.id)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PageContainer>
  );
}
