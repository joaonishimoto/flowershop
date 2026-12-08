"use client";

import { Copy, ExternalLink, Printer } from "lucide-react";
import { useSyncExternalStore } from "react";

import type { Store } from "@/data/schemas/store";
import { Button, buttonVariants } from "@/design-system/components/button";
import { Field } from "@/design-system/components/field";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { Input } from "@/design-system/components/input";
import { QrCode } from "@/design-system/components/qr-code";
import { toast } from "@/design-system/components/toast";
import { printSheet } from "@/features/print/print-host";
import { routes } from "@/lib/routes";

import { useDashboardStore } from "./dashboard-store";

const noChange = () => () => {};

/** The sheet for the counter or the shop window: the code, the name and the address. */
function QrSheet({ store, address }: { store: Store; address: string }) {
  return (
    <article className="flex min-h-dvh flex-col items-center justify-center gap-6 p-12 text-center">
      <h1 className="font-heading text-title font-semibold">{store.name}</h1>
      <p className="text-heading">Aponte a câmera do celular e peça suas flores</p>
      <QrCode value={address} label={`QR code da vitrine de ${store.name}`} className="w-80" />
      <p className="text-body">{address.replace(/^https?:\/\//, "")}</p>
    </article>
  );
}

/** The storefront address, ready to copy, send and print. */
export function StorefrontLink({ store }: { store: Store }) {
  const markFirstStep = useDashboardStore((state) => state.markFirstStep);
  // The address depends on where the panel is open, which only the browser knows.
  const origin = useSyncExternalStore(
    noChange,
    () => window.location.origin,
    () => "",
  );
  const address = `${origin}${routes.storefront(store.slug)}`;
  const shared = () => markFirstStep(store.id, "linkShared");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      toast("Link da vitrine copiado");
    } catch {
      toast("Não deu para copiar. Selecione o link e copie.");
    }
    shared();
  };

  if (!origin) return null;

  return (
    <div className="flex max-w-prose flex-col gap-5">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field
            label="Link da vitrine"
            hint="Coloque na bio do Instagram e no status do WhatsApp."
          >
            {(field) => (
              <Input
                placeholder="Endereço da vitrine"
                {...field}
                readOnly
                value={address}
                onFocus={(event) => event.target.select()}
              />
            )}
          </Field>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void copy()}>
          <Copy aria-hidden />
          Copiar o link
        </Button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`Peça suas flores na ${store.name}: ${address}`)}`}
          target="_blank"
          rel="noreferrer"
          onClick={shared}
          className={buttonVariants({ variant: "secondary" })}
        >
          <WhatsAppIcon aria-hidden />
          Enviar pelo WhatsApp
        </a>
        <a
          href={routes.storefront(store.slug)}
          target="_blank"
          rel="noreferrer"
          onClick={() => markFirstStep(store.id, "storefrontOpened")}
          className={buttonVariants({ variant: "ghost" })}
        >
          <ExternalLink aria-hidden />
          Abrir a vitrine
        </a>
      </div>

      <section className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:gap-5">
        <QrCode
          value={address}
          label="QR code da vitrine"
          className="w-40 shrink-0 border border-border"
        />
        <div className="flex min-w-0 flex-col items-start gap-2">
          <h2 className="text-body-sm font-semibold">QR code para imprimir</h2>
          <p className="text-body-sm text-text-muted">
            Deixe no balcão, na vitrine da loja ou junto com o cartão. Quem aponta a câmera cai
            direto na sua vitrine.
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              printSheet(<QrSheet store={store} address={address} />);
              shared();
            }}
          >
            <Printer aria-hidden />
            Imprimir o QR code
          </Button>
        </div>
      </section>
    </div>
  );
}
