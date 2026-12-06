import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { listStores } from "@/data/stores";
import { Badge } from "@/design-system/components/badge";
import { ModeToggle } from "@/design-system/components/mode-toggle";
import { PageContainer } from "@/features/shell/page-container";
import { PageHeader } from "@/features/shell/page-header";
import { routes } from "@/lib/routes";

type Area = { href: string; title: string; description: string; ready: boolean; phase: string };

export default async function HomePage() {
  const stores = await listStores();

  const areas: Area[] = [
    {
      href: routes.designSystem,
      title: "Design system",
      description: "Tokens ao vivo, com troca de loja e de modo",
      ready: true,
      phase: "Fase 1",
    },
    ...stores.map((store) => ({
      href: routes.storefront(store.slug),
      title: `Vitrine · ${store.name}`,
      description: store.tagline,
      ready: false,
      phase: "Fase 3",
    })),
    {
      href: routes.dashboard,
      title: "Painel da floricultura",
      description: "Pedidos, produtos, clientes e caixa",
      ready: false,
      phase: "Fase 4",
    },
    {
      href: routes.admin,
      title: "Super admin",
      description: "Lojas e planos da plataforma",
      ready: false,
      phase: "Fase 5",
    },
  ];

  return (
    <PageContainer className="flex max-w-prose flex-col gap-8">
      <PageHeader
        hideBackLink
        title="Flowershop"
        description="Plataforma para floriculturas. Este é o mapa do que já dá para abrir no MVP de frontend."
        actions={<ModeToggle />}
      />
      <nav aria-label="Áreas da plataforma">
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {areas.map((area) => (
            <li key={area.href}>
              <Link
                href={area.href}
                className="flex items-center gap-3 px-4 py-3 focus-ring transition-colors duration-fast hover:bg-surface-sunken"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold">{area.title}</span>
                  <span className="truncate text-body-sm text-text-muted">{area.description}</span>
                </span>
                <Badge tone={area.ready ? "success" : "neutral"}>
                  {area.ready ? "Pronto" : area.phase}
                </Badge>
                <ChevronRight className="size-4 shrink-0 text-text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </PageContainer>
  );
}
