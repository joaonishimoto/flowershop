"use client";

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

const sections = [
  ["loja", "Loja"],
  ["entrega", "Entrega"],
  ["ofertas", "Ofertas"],
  ["marca", "Marca"],
  ["vitrine", "Vitrine"],
  ["mensagens", "Mensagens"],
  ["painel", "Painel"],
  ["link", "Link da vitrine"],
] as const;
type SectionId = (typeof sections)[number][0];

export function SettingsScreen() {
  const { store, delivery, addOns } = useDashboard();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  // The open section lives in the address, so other screens can link straight to it.
  const aba = params.get("aba");
  const section: SectionId = sections.find(([id]) => id === aba)?.[0] ?? "loja";

  return (
    <Screen title="Configurações">
      <Tabs
        value={section}
        onValueChange={(next) => router.replace(`${pathname}?aba=${next}`, { scroll: false })}
      >
        <TabsList>
          {sections.map(([id, label]) => (
            <TabsTrigger key={id} value={id}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="loja">
          <StoreForm key={store.id} store={store} />
        </TabsContent>
        <TabsContent value="entrega">
          {delivery ? <DeliveryForm key={store.id} store={store} delivery={delivery} /> : null}
        </TabsContent>
        <TabsContent value="ofertas">
          {delivery ? (
            <OffersForm key={store.id} store={store} delivery={delivery} addOns={addOns} />
          ) : null}
        </TabsContent>
        <TabsContent value="marca">
          <BrandForm key={store.id} store={store} />
        </TabsContent>
        <TabsContent value="vitrine">
          <SiteForm key={store.id} store={store} />
        </TabsContent>
        <TabsContent value="mensagens">
          <MessagesForm key={store.id} store={store} />
        </TabsContent>
        <TabsContent value="painel">
          <PanelForm key={store.id} store={store} />
        </TabsContent>
        <TabsContent value="link">
          <StorefrontLink key={store.id} store={store} />
        </TabsContent>
      </Tabs>
      {section === "link" || section === "vitrine" || section === "painel" ? null : (
        <Alert tone="info" title="Fica salvo neste navegador">
          {section === "entrega" || section === "ofertas"
            ? "Nesta versão de demonstração isto vale para o painel e para a vitrine aberta neste navegador. Chega aos clientes quando o sistema tiver servidor."
            : "Nesta versão de demonstração as mudanças valem para o painel. Elas chegam à vitrine quando o sistema tiver servidor."}
        </Alert>
      )}
    </Screen>
  );
}
