"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import type { DeliveryConfig } from "@/data/schemas/store-config";
import type { Store } from "@/data/schemas/store";
import { Button } from "@/design-system/components/button";
import { Checkbox } from "@/design-system/components/checkbox";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { formatPriceInput, parsePrice } from "@/lib/format";

import { useDashboardStore } from "./dashboard-store";

const weekdays = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const hours = Array.from({ length: 13 }, (_, index) => index + 8);

type Area = { id: string; name: string; fee: string };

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

/** Where, when and for how much the shop delivers. */
export function DeliveryForm({ store, delivery }: { store: Store; delivery: DeliveryConfig }) {
  const saved = useDashboardStore((state) => state.deliveryEdits[store.id]);
  const saveDeliveryEdit = useDashboardStore((state) => state.saveDeliveryEdit);
  const [areas, setAreas] = useState<Area[]>(() =>
    delivery.neighborhoods
      .filter((item) => !item.pickup)
      .map((item) => ({ id: item.id, name: item.name, fee: formatPriceInput(item.fee) })),
  );
  const [slotsOff, setSlotsOff] = useState<string[]>(saved?.slotsOff ?? []);
  const [cutoff, setCutoff] = useState(delivery.sameDayCutoffHour);
  const [closed, setClosed] = useState<number[]>(delivery.closedWeekdays);
  const [tried, setTried] = useState(false);
  // Windows the platform has switched off are not the shop's to turn on.
  const slots = delivery.slots.filter((slot) => slot.available || slotsOff.includes(slot.id));

  const change = (id: string, patch: Partial<Area>) =>
    setAreas((all) => all.map((area) => (area.id === id ? { ...area, ...patch } : area)));
  const remove = (area: Area) => {
    const before = areas;
    setAreas((all) => all.filter((item) => item.id !== area.id));
    toast(
      `${area.name || "Região"} saiu da lista`,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setAreas(before);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  const invalid = (area: Area) => area.name.trim().length < 2 || parsePrice(area.fee) === null;
  const problem =
    areas.length === 0
      ? "Deixe pelo menos uma região de entrega."
      : areas.some(invalid)
        ? "Dê um nome a cada região e informe a taxa em reais, como 12,00."
        : slots.every((slot) => slotsOff.includes(slot.id))
          ? "Deixe pelo menos um horário de entrega ligado."
          : null;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (problem) return;
        saveDeliveryEdit(store.id, {
          sameDayCutoffHour: cutoff,
          closedWeekdays: closed,
          fees: {},
          areas: areas.map((area) => ({
            id: area.id,
            name: area.name.trim(),
            fee: parsePrice(area.fee) ?? 0,
          })),
          slotsOff,
        });
        toast("Entrega salva");
      }}
      className="flex max-w-prose flex-col gap-5"
    >
      <Group title="Regiões e taxas" hint="Onde você entrega e quanto cobra em cada lugar.">
        <ul className="flex flex-col gap-2">
          {areas.map((area, index) => (
            <li key={area.id} className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <Input
                  aria-label={`Nome da região ${index + 1}`}
                  placeholder="Bairro ou região"
                  value={area.name}
                  aria-invalid={tried && area.name.trim().length < 2 ? true : undefined}
                  onChange={(event) => change(area.id, { name: event.target.value })}
                />
              </div>
              <div className="w-24">
                <Input
                  aria-label={`Taxa de ${area.name || `região ${index + 1}`}, em reais`}
                  inputMode="decimal"
                  className="text-right tabular-nums"
                  value={area.fee}
                  aria-invalid={tried && parsePrice(area.fee) === null ? true : undefined}
                  onChange={(event) => change(area.id, { fee: event.target.value })}
                />
              </div>
              <Button
                variant="ghost"
                className="w-(--c-control-height-md) shrink-0 px-0"
                aria-label={`Tirar ${area.name || `a região ${index + 1}`}`}
                onClick={() => remove(area)}
              >
                <Trash2 aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={() =>
            setAreas((all) => [
              ...all,
              { id: `area-${crypto.randomUUID()}`, name: "", fee: "0,00" },
            ])
          }
        >
          <Plus aria-hidden />
          Adicionar região
        </Button>
      </Group>

      <Group title="Horários de entrega" hint="O cliente escolhe um destes horários ao comprar.">
        <div className="grid gap-2 sm:grid-cols-2">
          {slots.map((slot) => (
            <Checkbox
              key={slot.id}
              label={`${slot.label} · ${slot.window}`}
              checked={!slotsOff.includes(slot.id)}
              onCheckedChange={(checked) =>
                setSlotsOff((all) =>
                  checked === true ? all.filter((id) => id !== slot.id) : [...all, slot.id],
                )
              }
            />
          ))}
        </div>
      </Group>

      <Group title="Entrega no mesmo dia">
        <Field
          label="Aceitar pedidos para hoje até"
          hint="Pedidos feitos depois desta hora ficam para o dia seguinte."
        >
          {(field) => (
            <Select
              {...field}
              className="max-w-40"
              value={cutoff}
              onChange={(event) => setCutoff(Number(event.target.value))}
            >
              {hours.map((hour) => (
                <option key={hour} value={hour}>
                  {hour}h
                </option>
              ))}
            </Select>
          )}
        </Field>
      </Group>

      <Group title="Dias sem entrega">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {weekdays.map((name, day) => (
            <Checkbox
              key={name}
              label={name}
              checked={closed.includes(day)}
              onCheckedChange={(checked) =>
                setClosed((all) =>
                  checked === true ? [...all, day] : all.filter((item) => item !== day),
                )
              }
            />
          ))}
        </div>
      </Group>

      {tried && problem ? (
        <p role="alert" className="text-body-sm text-danger">
          {problem}
        </p>
      ) : null}
      <Button type="submit" className="self-start">
        Salvar a entrega
      </Button>
    </form>
  );
}
