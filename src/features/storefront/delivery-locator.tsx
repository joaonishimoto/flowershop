"use client";

import { MessageCircle, Store } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Alert } from "@/design-system/components/alert";
import { Button, buttonVariants } from "@/design-system/components/button";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import { cepDigits, formatCep, lookupCep } from "@/lib/cep";
import { findArea, placeLabel, type Place } from "@/lib/delivery-area";
import { formatPrice } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

import { useCartStore } from "./cart-store";
import { useStorefront } from "./storefront-provider";

type Search = "idle" | "loading" | "unknown" | "offline";

type DeliveryLocatorProps = {
  /** Shown when the order was sent without a place to deliver to. */
  error?: string;
  /** Called with the address of a postcode, so a form can fill in the street. */
  onFound?: (place: Place) => void;
};

/**
 * Asks for the postcode, finds the shop's area for it and shows the fee.
 * Outside every area, it says so and offers WhatsApp or collecting at the shop.
 */
export function DeliveryLocator({ error, onFound }: DeliveryLocatorProps) {
  const { storeId, delivery, content } = useStorefront();
  const place = useCartStore((state) => state.places[storeId]) ?? null;
  const neighborhoodId = useCartStore((state) => state.neighborhoodIds[storeId]) ?? "";
  const street = useCartStore((state) => state.drafts[storeId]?.street) ?? "";
  const setPlace = useCartStore((state) => state.setPlace);
  const setNeighborhood = useCartStore((state) => state.setNeighborhood);
  const saveDraft = useCartStore((state) => state.saveDraft);
  // Null until the customer types: the field then shows the postcode already saved.
  const [typed, setTyped] = useState<string | null>(null);
  const [search, setSearch] = useState<Search>("idle");
  const [byHand, setByHand] = useState(false);
  const request = useRef<AbortController | null>(null);

  const areas = delivery.neighborhoods;
  const cep = typed ?? (place ? formatCep(place.cep) : "");
  const current = place && cepDigits(cep) === place.cep ? place : null;
  const matched = current ? findArea(areas, current) : null;
  const chosen = areas.find((item) => item.id === neighborhoodId) ?? null;
  const counter = areas.find((item) => item.pickup) ?? null;
  const pickup = chosen?.pickup === true;

  // The area follows the address, also when the shop changes its areas.
  useEffect(() => {
    if (!current || pickup) return;
    const id = matched?.id ?? "";
    if (id !== neighborhoodId) setNeighborhood(storeId, id);
  }, [current, matched, pickup, neighborhoodId, setNeighborhood, storeId]);

  useEffect(() => () => request.current?.abort(), []);

  const find = async (value: string) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setSearch("loading");
    const result = await lookupCep(value, controller.signal);
    if (controller.signal.aborted) return;
    if (result.status !== "found") {
      setSearch(result.status);
      setPlace(storeId, null);
      return;
    }
    setSearch("idle");
    setByHand(false);
    setPlace(storeId, result.place);
    setNeighborhood(storeId, findArea(areas, result.place)?.id ?? "");
    if (result.place.street && street.trim() === "") {
      saveDraft(storeId, { street: `${result.place.street}, ` });
    }
    onFound?.(result.place);
  };

  const change = (value: string) => {
    const next = formatCep(value);
    setTyped(next);
    if (cepDigits(next).length === 8) {
      void find(next);
    } else {
      request.current?.abort();
      setSearch("idle");
    }
  };

  const pickByHand = !current && (byHand || search === "unknown" || search === "offline");
  const listed = !current && !pickup && (pickByHand || chosen !== null);
  const offer = delivery.freeDelivery;

  return (
    <div className="flex flex-col gap-3">
      <Field
        label="CEP da entrega"
        hint={
          search === "loading" ? "Procurando o endereço…" : "Com o CEP, a taxa aparece na hora."
        }
        error={
          search === "unknown"
            ? "Não achamos esse CEP. Confira os números ou escolha a região abaixo."
            : !current && !chosen
              ? error
              : undefined
        }
      >
        {(control) => (
          <Input
            {...control}
            value={cep}
            onChange={(event) => change(event.target.value)}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
            className="max-w-40 tabular-nums"
          />
        )}
      </Field>

      {search === "offline" ? (
        <Alert tone="info" title="Não deu para consultar o CEP agora">
          Escolha a região na lista abaixo.
        </Alert>
      ) : null}

      {pickup ? (
        <Alert tone="success" title="Você vai retirar na loja, sem taxa">
          <Button
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => setNeighborhood(storeId, matched?.id ?? "")}
          >
            Prefiro receber no endereço
          </Button>
        </Alert>
      ) : current && matched ? (
        <Alert tone="success" title={`Entregamos em ${placeLabel(current)}`}>
          {matched.name} ·{" "}
          {matched.fee === 0 ? "entrega grátis" : `taxa de ${formatPrice(matched.fee)}`}
          {offer && matched.fee > 0 && offer.neighborhoodIds.includes(matched.id)
            ? ` · grátis a partir de ${formatPrice(offer.minSubtotal)}`
            : null}
        </Alert>
      ) : current ? (
        <Alert tone="warning" title={`Ainda não entregamos em ${placeLabel(current)} pelo site`}>
          <p>Fale com a gente: muitas vezes dá para combinar a entrega.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={whatsappLink(
                content.contact.whatsapp,
                `Olá! Quero fazer um pedido, mas o site ainda não entrega em ${placeLabel(current)} (CEP ${formatCep(current.cep)}). Vocês conseguem entregar aí?`,
              )}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "whatsapp", size: "sm" })}
            >
              <MessageCircle aria-hidden />
              Combinar pelo WhatsApp
            </a>
            {counter ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setNeighborhood(storeId, counter.id)}
              >
                <Store aria-hidden />
                Retirar na loja
              </Button>
            ) : null}
          </div>
        </Alert>
      ) : null}

      {listed ? (
        <Field label="Região ou retirada">
          {(control) => (
            <Select
              {...control}
              value={neighborhoodId}
              onChange={(event) => setNeighborhood(storeId, event.target.value)}
            >
              <option value="">Escolha a região</option>
              {areas.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.fee === 0 ? "grátis" : formatPrice(item.fee)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      ) : null}

      {!current && !pickup && !listed ? (
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <button
            type="button"
            onClick={() => setByHand(true)}
            className="self-start rounded-sm text-body-sm text-brand-text underline underline-offset-4 focus-ring"
          >
            Não sei o CEP
          </button>
          {counter ? (
            <button
              type="button"
              onClick={() => setNeighborhood(storeId, counter.id)}
              className="self-start rounded-sm text-body-sm text-brand-text underline underline-offset-4 focus-ring"
            >
              Vou retirar na loja
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
