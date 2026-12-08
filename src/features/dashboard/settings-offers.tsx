"use client";

import { ArrowRight, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { DeliveryConfig } from "@/data/schemas/store-config";
import type { Store } from "@/data/schemas/store";
import { Button } from "@/design-system/components/button";
import { Checkbox } from "@/design-system/components/checkbox";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { Switch } from "@/design-system/components/switch";
import { toast } from "@/design-system/components/toast";
import { formatPriceInput, parsePrice } from "@/lib/format";
import { routes } from "@/lib/routes";

import { useDashboardStore } from "./dashboard-store";

type CouponRow = { key: string; code: string; percent: string };

function Group({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2 border-t border-border pt-5 first:border-t-0 first:pt-0">
      <legend className="float-left mb-1 w-full text-body-sm font-semibold">{title}</legend>
      {hint ? <p className="text-body-sm text-text-muted">{hint}</p> : null}
      {children}
    </fieldset>
  );
}

/** "em Moema", "em Moema e Pinheiros", "em Moema, Pinheiros e Santana". */
function inWords(names: string[], all: boolean): string {
  if (all) return "em toda a área de entrega";
  if (names.length <= 1) return `em ${names[0] ?? ""}`;
  return `em ${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;
}

type OffersFormProps = { store: Store; delivery: DeliveryConfig };

/** What the shop gives on top of the catalogue: discount codes and free delivery. */
export function OffersForm({ store, delivery }: OffersFormProps) {
  const saved = useDashboardStore((state) => state.deliveryEdits[store.id]);
  const saveDeliveryEdit = useDashboardStore((state) => state.saveDeliveryEdit);
  const areas = delivery.neighborhoods.filter((item) => !item.pickup);

  const [coupons, setCoupons] = useState<CouponRow[]>(() =>
    delivery.coupons.map((item) => ({
      key: item.code,
      code: item.code,
      percent: String(item.percent),
    })),
  );
  const [freeOn, setFreeOn] = useState(delivery.freeDelivery !== undefined);
  const [freeFrom, setFreeFrom] = useState(
    formatPriceInput(delivery.freeDelivery?.minSubtotal ?? 20000),
  );
  const [freeAreas, setFreeAreas] = useState<string[]>(
    delivery.freeDelivery?.neighborhoodIds ?? areas.map((item) => item.id),
  );
  const [tried, setTried] = useState(false);

  const percentOf = (text: string) => {
    const value = Number(text);
    return Number.isInteger(value) && value >= 1 && value <= 100 ? value : null;
  };
  const codes = coupons.map((item) => item.code.trim().toUpperCase());
  const chosenAreas = areas.filter((item) => freeAreas.includes(item.id));
  const freeValue = parsePrice(freeFrom);

  const problem = coupons.some((item) => item.code.trim().length < 3 || !percentOf(item.percent))
    ? "Cada cupom precisa de um código com pelo menos 3 letras e um desconto de 1 a 100%."
    : new Set(codes).size !== codes.length
      ? "Há dois cupons com o mesmo código."
      : freeOn && (freeValue === null || freeValue <= 0)
        ? "Informe a partir de quanto a entrega é grátis, como 200,00."
        : freeOn && chosenAreas.length === 0
          ? "Escolha pelo menos uma região para a entrega grátis."
          : null;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (problem) return;
        saveDeliveryEdit(store.id, {
          ...(saved ?? {
            sameDayCutoffHour: delivery.sameDayCutoffHour,
            closedWeekdays: delivery.closedWeekdays,
            fees: {},
          }),
          coupons: coupons.map((item) => ({
            code: item.code.trim().toUpperCase(),
            percent: percentOf(item.percent) ?? 1,
          })),
          freeDelivery: freeOn
            ? {
                minSubtotal: freeValue ?? 0,
                neighborhoodIds: chosenAreas.map((item) => item.id),
                areaLabel: inWords(
                  chosenAreas.map((item) => item.name),
                  chosenAreas.length === areas.length,
                ),
              }
            : null,
        });
        toast("Ofertas salvas");
      }}
      className="flex max-w-prose flex-col gap-5"
    >
      <Group title="Cupons de desconto" hint="O cliente digita o código na cesta.">
        {coupons.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {coupons.map((item, index) => (
              <li key={item.key} className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <Input
                    aria-label={`Código do cupom ${index + 1}`}
                    placeholder="Código, como MAES10"
                    value={item.code}
                    autoCapitalize="characters"
                    autoComplete="off"
                    className="uppercase"
                    aria-invalid={tried && item.code.trim().length < 3 ? true : undefined}
                    onChange={(event) =>
                      setCoupons((all) =>
                        all.map((entry) =>
                          entry.key === item.key ? { ...entry, code: event.target.value } : entry,
                        ),
                      )
                    }
                  />
                </div>
                <div className="relative w-24">
                  <Input
                    aria-label={`Desconto do cupom ${item.code || index + 1}, em por cento`}
                    inputMode="numeric"
                    placeholder="10"
                    className="pr-8 text-right tabular-nums"
                    value={item.percent}
                    aria-invalid={tried && !percentOf(item.percent) ? true : undefined}
                    onChange={(event) =>
                      setCoupons((all) =>
                        all.map((entry) =>
                          entry.key === item.key
                            ? { ...entry, percent: event.target.value }
                            : entry,
                        ),
                      )
                    }
                  />
                  <span
                    className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-body-sm text-text-muted"
                    aria-hidden
                  >
                    %
                  </span>
                </div>
                <Button
                  variant="ghost"
                  className="w-(--c-control-height-md) shrink-0 px-0"
                  aria-label={`Tirar o cupom ${item.code || index + 1}`}
                  onClick={() => setCoupons((all) => all.filter((entry) => entry.key !== item.key))}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body-sm text-text-muted">Nenhum cupom valendo.</p>
        )}
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={() =>
            setCoupons((all) => [...all, { key: crypto.randomUUID(), code: "", percent: "10" }])
          }
        >
          <Plus aria-hidden />
          Adicionar cupom
        </Button>
      </Group>

      <Group title="Entrega grátis">
        <div className="flex items-center gap-3 text-body-sm">
          <Switch label="Oferecer entrega grátis" checked={freeOn} onCheckedChange={setFreeOn} />
          <span aria-hidden>Oferecer entrega grátis a partir de um valor</span>
        </div>
        {freeOn ? (
          <>
            <Field label="A partir de (R$)" hint="Vale sobre o valor dos produtos.">
              {(field) => (
                <Input
                  {...field}
                  inputMode="decimal"
                  placeholder="200,00"
                  className="max-w-40 tabular-nums"
                  value={freeFrom}
                  onChange={(event) => setFreeFrom(event.target.value)}
                />
              )}
            </Field>
            <div
              role="group"
              aria-label="Regiões com entrega grátis"
              className="grid gap-2 sm:grid-cols-2"
            >
              {areas.map((area) => (
                <Checkbox
                  key={area.id}
                  label={area.name}
                  checked={freeAreas.includes(area.id)}
                  onCheckedChange={(checked) =>
                    setFreeAreas((all) =>
                      checked === true ? [...all, area.id] : all.filter((id) => id !== area.id),
                    )
                  }
                />
              ))}
            </div>
          </>
        ) : null}
      </Group>

      <Group title="Adicionais">
        <Link
          href={`${routes.dashboardProducts}#adicionais`}
          className="inline-flex items-center gap-1 self-start rounded-sm text-body-sm font-semibold text-brand-text underline-offset-4 focus-ring hover:underline"
        >
          Editar os adicionais em Produtos
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Group>

      {tried && problem ? (
        <p role="alert" className="text-body-sm text-danger">
          {problem}
        </p>
      ) : null}
      <Button type="submit" className="self-start">
        Salvar as ofertas
      </Button>
    </form>
  );
}
