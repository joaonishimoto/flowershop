import { Flower2 } from "lucide-react";
import { notFound } from "next/navigation";

import { Badge } from "@/design-system/components/badge";
import { LinkButton } from "@/features/shell/link-button";
import { PageContainer } from "@/features/shell/page-container";
import { resolveCurrentStore } from "@/lib/current-store";
import { routes } from "@/lib/routes";

export default async function StorefrontHomePage({ params }: PageProps<"/loja/[slug]">) {
  const { slug } = await params;
  const current = await resolveCurrentStore(slug);
  if (!current) notFound();

  const { store } = current;

  return (
    <PageContainer className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16 lg:py-20">
      <div className="flex flex-col items-start gap-6">
        <Badge tone="accent">Vitrine em construção · Fase 3</Badge>
        <h1 className="font-heading text-display font-semibold text-balance">{store.tagline}</h1>
        <p className="max-w-prose text-subheading text-text-muted">
          Esta página já usa a marca da {store.name}: cores, tipografia e cantos vêm do tema da
          loja. O catálogo, a cesta e o checkout chegam na fase 3.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href={routes.designSystem} size="lg">
            Ver o design system
          </LinkButton>
          <LinkButton href={routes.home} size="lg" variant="secondary">
            Voltar ao início
          </LinkButton>
        </div>
      </div>
      <div
        aria-hidden
        className="flex aspect-4/3 items-center justify-center rounded-lg bg-brand-subtle text-brand-text"
      >
        <Flower2 className="size-24" strokeWidth={1} />
      </div>
    </PageContainer>
  );
}
