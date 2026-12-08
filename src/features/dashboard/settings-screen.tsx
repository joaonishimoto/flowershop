"use client";

import {
  Gift,
  LayoutDashboard,
  Link2,
  MessageCircle,
  Palette,
  PanelsTopLeft,
  Store as StoreIcon,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Alert } from "@/design-system/components/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/components/tabs";

import { useDashboard } from "./dashboard-provider";
import { Screen } from "./screen";
import { BrandForm } from "./settings-brand";
import { DeliveryForm } from "./settings-delivery";
import { StorefrontLink } from "./settings-link";
import { MessagesForm } from "./settings-messages";
import { PanelForm } from "./settings-panel";
import { OffersForm } from "./settings-offers";
import { SiteForm } from "./settings-site";
import { StoreForm } from "./settings-store";
import { PreviewDock } from "./storefront-preview";

const sections = [
  ["loja", "Loja", StoreIcon, "Nome, endereço e contato da floricultura."],
  ["entrega", "Entrega", Truck, "Regiões, taxas, horários e datas especiais."],
  ["ofertas", "Ofertas", Gift, "Cupons, entrega grátis e adicionais."],
  ["marca", "Marca", Palette, "Paleta, cores, fontes e formas da vitrine."],
  ["vitrine", "Vitrine", PanelsTopLeft, "Dobras, catálogo e o estilo de cada parte da página."],
  ["mensagens", "Mensagens", MessageCircle, "Textos prontos para falar com os clientes."],
  ["painel", "Painel", LayoutDashboard, "Como os pedidos aparecem no quadro do painel."],
  ["link", "Link da vitrine", Link2, "Endereço e QR code para divulgar."],
] as const satisfies readonly (readonly [string, string, LucideIcon, string])[];
type SectionId = (typeof sections)[number][0];

export function SettingsScreen() {
  const { store, delivery } = useDashboard();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  // The open section lives in the address, so other screens can link straight to it.
  const aba = params.get("aba");
  const current = sections.find(([id]) => id === aba) ?? sections[0];
  const section: SectionId = current[0];

  return (
    <Screen title="Configurações">
      <Tabs
        value={section}
        orientation="vertical"
        onValueChange={(next) => router.replace(`${pathname}?aba=${next}`, { scroll: false })}
        className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10"
      >
        <TabsList variant="side" aria-label="Seções das configurações">
          {sections.map(([id, label, Icon]) => (
            <TabsTrigger key={id} value={id} variant="side">
              <Icon aria-hidden />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <header className="flex flex-col gap-0.5 border-b border-border pb-4">
            <h2 className="text-body font-semibold">{current[1]}</h2>
            <p className="text-body-sm text-text-muted">{current[3]}</p>
          </header>
          <TabsContent className="pt-0" value="loja">
            <StoreForm key={store.id} store={store} />
          </TabsContent>
          <TabsContent className="pt-0" value="entrega">
            {delivery ? <DeliveryForm key={store.id} store={store} delivery={delivery} /> : null}
          </TabsContent>
          <TabsContent className="pt-0" value="ofertas">
            {delivery ? <OffersForm key={store.id} store={store} delivery={delivery} /> : null}
          </TabsContent>
          <TabsContent className="pt-0" value="marca">
            <PreviewDock slug={store.slug}>
              <BrandForm key={store.id} store={store} />
            </PreviewDock>
          </TabsContent>
          <TabsContent className="pt-0" value="vitrine">
            <PreviewDock slug={store.slug}>
              <SiteForm key={store.id} store={store} />
            </PreviewDock>
          </TabsContent>
          <TabsContent className="pt-0" value="mensagens">
            <MessagesForm key={store.id} store={store} />
          </TabsContent>
          <TabsContent className="pt-0" value="painel">
            <PanelForm key={store.id} store={store} />
          </TabsContent>
          <TabsContent className="pt-0" value="link">
            <StorefrontLink key={store.id} store={store} />
          </TabsContent>
          {section === "link" || section === "vitrine" || section === "painel" ? null : (
            <Alert tone="info" title="Fica salvo neste navegador">
              {section === "entrega" || section === "ofertas" || section === "marca"
                ? "Nesta versão de demonstração isto vale para o painel e para a vitrine aberta neste navegador. Chega aos clientes quando o sistema tiver servidor."
                : "Nesta versão de demonstração as mudanças valem para o painel. Elas chegam à vitrine quando o sistema tiver servidor."}
            </Alert>
          )}
        </div>
      </Tabs>
    </Screen>
  );
}
