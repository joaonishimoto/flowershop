"use client";

import {
  Gift,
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
import { OffersForm } from "./settings-offers";
import { SiteForm } from "./settings-site";
import { StoreForm } from "./settings-store";

const sections = [
  ["loja", "Loja", StoreIcon, "Nome, endereço e contato da floricultura."],
  ["entrega", "Entrega", Truck, "Regiões, taxas, horários e datas especiais."],
  ["ofertas", "Ofertas", Gift, "Cupons, entrega grátis e adicionais."],
  ["marca", "Marca", Palette, "Cores, fonte e cantos da vitrine."],
  ["vitrine", "Vitrine", PanelsTopLeft, "O que aparece na página da loja."],
  ["mensagens", "Mensagens", MessageCircle, "Textos prontos para falar com os clientes."],
  ["link", "Link da vitrine", Link2, "Endereço e QR code para divulgar."],
] as const satisfies readonly (readonly [string, string, LucideIcon, string])[];
type SectionId = (typeof sections)[number][0];

export function SettingsScreen() {
  const { store, delivery, addOns } = useDashboard();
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
        <TabsList
          aria-label="Seções das configurações"
          className="lg:sticky lg:top-6 lg:w-52 lg:shrink-0 lg:flex-col lg:gap-0.5 lg:border-b-0"
        >
          {sections.map(([id, label, Icon]) => (
            <TabsTrigger
              key={id}
              value={id}
              className="flex items-center gap-2 lg:mb-0 lg:rounded-md lg:border-b-0 lg:px-3 lg:py-2 lg:text-left lg:hover:bg-surface-sunken lg:data-[state=active]:bg-brand-subtle lg:data-[state=active]:text-brand-text"
            >
              <Icon className="size-4 shrink-0" aria-hidden />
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
            {delivery ? (
              <OffersForm key={store.id} store={store} delivery={delivery} addOns={addOns} />
            ) : null}
          </TabsContent>
          <TabsContent className="pt-0" value="marca">
            <BrandForm key={store.id} store={store} />
          </TabsContent>
          <TabsContent className="pt-0" value="vitrine">
            <SiteForm key={store.id} store={store} />
          </TabsContent>
          <TabsContent className="pt-0" value="mensagens">
            <MessagesForm key={store.id} store={store} />
          </TabsContent>
          <TabsContent className="pt-0" value="link">
            <StorefrontLink key={store.id} store={store} />
          </TabsContent>
          {section === "link" || section === "vitrine" ? null : (
            <Alert tone="info" title="Fica salvo neste navegador">
              {section === "entrega" || section === "ofertas"
                ? "Nesta versão de demonstração isto vale para o painel e para a vitrine aberta neste navegador. Chega aos clientes quando o sistema tiver servidor."
                : "Nesta versão de demonstração as mudanças valem para o painel. Elas chegam à vitrine quando o sistema tiver servidor."}
            </Alert>
          )}
        </div>
      </Tabs>
    </Screen>
  );
}
