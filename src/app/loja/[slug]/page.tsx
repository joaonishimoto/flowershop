import { CalendarClock, PenLine, Truck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { occasionLabel, occasions } from "@/data/schemas/product";
import { listProducts } from "@/data/products";
import { getDeliveryConfig } from "@/data/store-config";
import { LinkButton } from "@/features/shell/link-button";
import { PageContainer } from "@/features/shell/page-container";
import { FlowerArt } from "@/features/storefront/flower-art";
import { ProductCard } from "@/features/storefront/product-card";
import { resolveCurrentStore } from "@/lib/current-store";
import { routes } from "@/lib/routes";

export default async function StorefrontHomePage({ params }: PageProps<"/loja/[slug]">) {
  const { slug } = await params;
  const current = await resolveCurrentStore(slug);
  if (!current) notFound();

  const { store } = current;
  const [products, delivery] = await Promise.all([
    listProducts(store.id),
    getDeliveryConfig(store.id),
  ]);
  const bestSellers = products.filter((product) => product.bestSeller).slice(0, 4);
  const usedOccasions = occasions.filter((occasion) =>
    products.some((product) => product.occasions.includes(occasion)),
  );

  const promises = [
    {
      icon: Truck,
      title: "Entrega no mesmo dia",
      text: `Para pedidos feitos até ${delivery.sameDayCutoffHour}h.`,
    },
    {
      icon: CalendarClock,
      title: "Você escolhe dia e turno",
      text: "Agende com até " + delivery.daysAhead + " dias de antecedência.",
    },
    {
      icon: PenLine,
      title: "Cartão escrito à mão",
      text: "Sua mensagem vai junto, sem custo.",
    },
  ];

  return (
    <>
      <section className="border-b border-border bg-surface">
        <PageContainer className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <h1 className="font-heading text-display font-semibold text-balance">
              {store.tagline}
            </h1>
            <p className="max-w-prose text-subheading text-text-muted">
              Flores frescas montadas no dia, entregues em {store.city.split(",")[0]} na data e no
              turno que você escolher.
            </p>
            <div className="flex flex-wrap gap-3">
              <LinkButton href={routes.catalog(store.slug)} size="lg">
                Ver catálogo
              </LinkButton>
            </div>
          </div>
          <div className="aspect-4/3 overflow-hidden rounded-lg lg:aspect-square">
            <FlowerArt seed={`${store.id}-hero`} />
          </div>
        </PageContainer>
      </section>

      <PageContainer className="flex flex-col gap-12 lg:gap-16">
        <ul className="grid gap-4 sm:grid-cols-3">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-brand-text">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="flex flex-col">
                <span className="font-semibold">{title}</span>
                <span className="text-body-sm text-text-muted">{text}</span>
              </div>
            </li>
          ))}
        </ul>

        <section aria-labelledby="ocasioes" className="flex flex-col gap-4">
          <h2 id="ocasioes" className="font-heading text-title font-semibold">
            Para qual ocasião?
          </h2>
          <ul className="flex flex-wrap gap-2">
            {usedOccasions.map((occasion) => (
              <li key={occasion}>
                <Link
                  href={`${routes.catalog(store.slug)}?ocasiao=${occasion}`}
                  className="inline-flex h-(--c-control-height-md) items-center rounded-full border border-border-strong bg-surface px-4 font-semibold focus-ring transition-colors duration-fast hover:bg-brand-subtle"
                >
                  {occasionLabel[occasion]}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="mais-vendidos" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id="mais-vendidos" className="font-heading text-title font-semibold">
              Mais vendidos
            </h2>
            <Link
              href={routes.catalog(store.slug)}
              className="rounded-sm font-semibold text-brand-text underline-offset-4 focus-ring hover:underline"
            >
              Ver todos os {products.length} produtos
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {bestSellers.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} href={routes.product(store.slug, product.id)} />
              </li>
            ))}
          </ul>
        </section>
      </PageContainer>
    </>
  );
}
