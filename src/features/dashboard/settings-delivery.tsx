"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import type { DeliveryConfig } from "@/data/schemas/store-config";
import type { Store } from "@/data/schemas/store";
import { Button } from "@/design-system/components/button";
import { Checkbox } from "@/design-system/components/checkbox";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import { TagInput } from "@/design-system/components/tag-input";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { cepDigits, formatCep, lookupCep } from "@/lib/cep";
import {
  cityName,
  findArea,
  placeKey,
  placeLabel,
  repeatedDistrict,
  type Place,
} from "@/lib/delivery-area";
import { formatPrice, formatPriceInput, parsePrice } from "@/lib/format";

import { useDashboardStore } from "./dashboard-store";

const weekdays = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const hours = Array.from({ length: 13 }, (_, index) => index + 8);

type Area = { id: string; name: string; fee: string; city: string; districts: string[] };
type SpecialRow = { key: string; date: string; closed: boolean; limit: string };
/** A whole number from 1 up, or null for anything else. Blank is "no limit". */
const countOf = (text: string) => {
  const value = Number(text);
  return text.trim() !== "" && Number.isInteger(value) && value >= 1 ? value : null;
};
type Check = "idle" | "loading" | "unknown" | "offline";

const NEW_AREA = "new";

/** Tries a postcode against the areas on screen, and fits it in when it is left out. */
function CepCheck({
  areas,
  onInclude,
}: {
  areas: Area[];
  onInclude: (place: Place, areaId: string) => void;
}) {
  const [cep, setCep] = useState("");
  const [check, setCheck] = useState<Check>("idle");
  const [place, setPlace] = useState<Place | null>(null);
  const request = useRef<AbortController | null>(null);

  const change = async (value: string) => {
    const next = formatCep(value);
    setCep(next);
    setPlace(null);
    request.current?.abort();
    if (cepDigits(next).length !== 8) {
      setCheck("idle");
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setCheck("loading");
    const result = await lookupCep(next, controller.signal);
    if (controller.signal.aborted) return;
    if (result.status === "found") {
      setPlace(result.place);
      setCheck("idle");
    } else {
      setCheck(result.status);
    }
  };

  const area = place
    ? findArea(
        areas.map((item) => ({ ...item, fee: parsePrice(item.fee) ?? 0 })),
        place,
      )
    : null;
  const withDistricts = areas.filter((item) => item.districts.length > 0 && item.name.trim());

  return (
    <div className="flex flex-col gap-2">
      <Field
        label="Testar um CEP"
        hint={
          check === "loading"
            ? "Procurando o endereço…"
            : "Veja em qual região um endereço cai, como o cliente vê no site."
        }
        error={
          check === "unknown"
            ? "Não achamos esse CEP. Confira os números."
            : check === "offline"
              ? "Não deu para consultar o CEP agora. Tente de novo em instantes."
              : undefined
        }
      >
        {(field) => (
          <Input
            {...field}
            value={cep}
            onChange={(event) => void change(event.target.value)}
            inputMode="numeric"
            autoComplete="off"
            placeholder="00000-000"
            className="max-w-40 tabular-nums"
          />
        )}
      </Field>
      <div role="status" className="text-body-sm">
        {place && area ? (
          <p>
            <strong className="font-semibold">{placeLabel(place)}</strong> entra em {area.name}, com{" "}
            {area.fee === 0 ? "entrega grátis" : `taxa de ${formatPrice(area.fee)}`}.
          </p>
        ) : place ? (
          <p>
            <strong className="font-semibold">{placeLabel(place)}</strong> está fora das suas
            regiões. No site, o cliente é convidado a chamar no WhatsApp.
          </p>
        ) : null}
      </div>
      {place && !area ? (
        <Field label={`Atender ${place.district || place.city}`}>
          {(field) => (
            <Select
              {...field}
              className="max-w-xs"
              value=""
              onChange={(event) => {
                if (!event.target.value) return;
                onInclude(place, event.target.value);
              }}
            >
              <option value="">Escolha onde incluir</option>
              {place.district
                ? withDistricts.map((item) => (
                    <option key={item.id} value={item.id}>
                      Incluir em {item.name}
                    </option>
                  ))
                : null}
              <option value={NEW_AREA}>Criar uma região nova</option>
            </Select>
          )}
        </Field>
      ) : null}
    </div>
  );
}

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
      .map((item) => ({
        id: item.id,
        name: item.name,
        fee: formatPriceInput(item.fee),
        city: item.city ?? "",
        districts: item.districts ?? [],
      })),
  );
  const [slotsOff, setSlotsOff] = useState<string[]>(saved?.slotsOff ?? []);
  const [cutoff, setCutoff] = useState(delivery.sameDayCutoffHour);
  const [closed, setClosed] = useState<number[]>(delivery.closedWeekdays);
  const [limit, setLimit] = useState(delivery.slotLimit ? String(delivery.slotLimit) : "");
  const [special, setSpecial] = useState<SpecialRow[]>(() =>
    (delivery.specialDays ?? []).map((item) => ({
      key: item.date,
      date: item.date,
      closed: item.closed,
      limit: item.slotLimit ? String(item.slotLimit) : "",
    })),
  );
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

  const include = (place: Place, areaId: string) => {
    const district = place.district;
    if (areaId === NEW_AREA) {
      setAreas((all) => [
        ...all,
        {
          id: `area-${crypto.randomUUID()}`,
          name: district || place.city,
          fee: "0,00",
          city: place.city,
          districts: district ? [district] : [],
        },
      ]);
      toast(`Região criada para ${district || place.city}. Informe a taxa e salve.`);
      return;
    }
    const target = areas.find((item) => item.id === areaId);
    setAreas((all) =>
      all.map((item) =>
        item.id === areaId
          ? { ...item, city: item.city || place.city, districts: [...item.districts, district] }
          : item,
      ),
    );
    toast(`${district} entrou em ${target?.name ?? "a região"}. Salve para valer no site.`);
  };

  const repeated = repeatedDistrict(areas);
  const invalid = (area: Area) => area.name.trim().length < 2 || parsePrice(area.fee) === null;
  const problem =
    areas.length === 0
      ? "Deixe pelo menos uma região de entrega."
      : areas.some(invalid)
        ? "Dê um nome a cada região e informe a taxa em reais, como 12,00."
        : limit.trim() !== "" && countOf(limit) === null
          ? "O limite por horário é um número de pedidos, como 12. Em branco, não há limite."
          : special.some(
                (item) =>
                  !item.date || (!item.closed && item.limit.trim() !== "" && !countOf(item.limit)),
              )
            ? "Cada data especial precisa do dia. O limite, quando houver, é um número de pedidos."
            : new Set(special.map((item) => item.date)).size !== special.length
              ? "A mesma data especial aparece duas vezes."
              : repeated
                ? `${repeated} está em duas regiões da mesma cidade. Deixe em uma só.`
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
          // Offers saved in their own tab stay as they are.
          ...saved,
          sameDayCutoffHour: cutoff,
          closedWeekdays: closed,
          fees: {},
          areas: areas.map((area) => ({
            id: area.id,
            name: area.name.trim(),
            fee: parsePrice(area.fee) ?? 0,
            ...(area.city.trim() ? { city: cityName(area.city) } : {}),
            ...(area.districts.length > 0 ? { districts: area.districts } : {}),
          })),
          slotsOff,
          slotLimit: countOf(limit),
          specialDays: special.map((item) => ({
            date: item.date,
            closed: item.closed,
            ...(!item.closed && countOf(item.limit) ? { slotLimit: countOf(item.limit) ?? 1 } : {}),
          })),
        });
        toast("Entrega salva");
      }}
      className="flex max-w-prose flex-col gap-5"
    >
      <Group
        title="Regiões e taxas"
        hint="O cliente digita o CEP no site e a taxa aparece sozinha. Fora destas regiões, o site avisa e convida a chamar no WhatsApp."
      >
        <ul className="flex flex-col gap-2">
          {areas.map((area, index) => (
            <li
              key={area.id}
              className="flex flex-col gap-2 rounded-md border border-border bg-surface p-3"
            >
              <div className="flex items-start gap-2">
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
                    placeholder="0,00"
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
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <Input
                  aria-label={`Cidade de ${area.name || `região ${index + 1}`}`}
                  placeholder="Cidade"
                  value={area.city}
                  onChange={(event) => change(area.id, { city: event.target.value })}
                />
                <div className="sm:col-span-2">
                  <TagInput
                    label={`Bairros de ${area.name || `região ${index + 1}`}`}
                    placeholder={
                      area.districts.length === 0 ? "Bairros, separados por vírgula" : ""
                    }
                    value={area.districts}
                    keyOf={placeKey}
                    onChange={(districts) => change(area.id, { districts })}
                  />
                </div>
              </div>
              <p className="text-body-sm text-text-muted">
                {area.districts.length > 0
                  ? `Vale só para ${area.districts.length === 1 ? "este bairro" : `estes ${area.districts.length} bairros`}.`
                  : area.city.trim()
                    ? `Sem bairros, vale para o resto de ${cityName(area.city)}.`
                    : "Sem cidade nem bairros, vale para o bairro ou a cidade com este nome."}
              </p>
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
              {
                id: `area-${crypto.randomUUID()}`,
                name: "",
                fee: "0,00",
                city: cityName(store.city),
                districts: [],
              },
            ])
          }
        >
          <Plus aria-hidden />
          Adicionar região
        </Button>
        <div className="mt-2 border-t border-border pt-4">
          <CepCheck areas={areas} onInclude={include} />
        </div>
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

      <Group title="Limite por horário">
        <Field
          label="Máximo de pedidos por horário"
          optional
          hint="Em branco, não há limite. Quando o horário enche, aparece como esgotado no site."
        >
          {(field) => (
            <Input
              placeholder="Sem limite"
              {...field}
              inputMode="numeric"
              className="max-w-40 tabular-nums"
              value={limit}
              onChange={(event) => setLimit(event.target.value)}
            />
          )}
        </Field>
      </Group>

      <Group
        title="Datas especiais"
        hint="Feriados em que a loja fecha e datas fortes, como o Dia das Mães, com limite próprio."
      >
        {special.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {special.map((item, index) => {
              const patch = (next: Partial<SpecialRow>) =>
                setSpecial((all) =>
                  all.map((entry) => (entry.key === item.key ? { ...entry, ...next } : entry)),
                );
              return (
                <li
                  key={item.key}
                  className="flex flex-wrap items-start gap-2 rounded-md border border-border bg-surface p-3"
                >
                  <div className="min-w-36 flex-1">
                    <Input
                      type="date"
                      aria-label={`Dia da data especial ${index + 1}`}
                      value={item.date}
                      aria-invalid={tried && !item.date ? true : undefined}
                      onChange={(event) => patch({ date: event.target.value })}
                    />
                  </div>
                  <div className="min-w-36 flex-1">
                    <Select
                      aria-label={`Regra da data especial ${index + 1}`}
                      value={item.closed ? "closed" : "open"}
                      onChange={(event) => patch({ closed: event.target.value === "closed" })}
                    >
                      <option value="closed">Sem entrega</option>
                      <option value="open">Entrega com limite próprio</option>
                    </Select>
                  </div>
                  {item.closed ? null : (
                    <div className="w-24">
                      <Input
                        aria-label={`Pedidos por horário na data especial ${index + 1}`}
                        placeholder="Limite"
                        inputMode="numeric"
                        className="text-right tabular-nums"
                        value={item.limit}
                        onChange={(event) => patch({ limit: event.target.value })}
                      />
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    className="w-(--c-control-height-md) shrink-0 px-0"
                    aria-label={`Tirar a data especial ${index + 1}`}
                    onClick={() =>
                      setSpecial((all) => all.filter((entry) => entry.key !== item.key))
                    }
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : null}
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={() =>
            setSpecial((all) => [
              ...all,
              { key: crypto.randomUUID(), date: "", closed: true, limit: "" },
            ])
          }
        >
          <Plus aria-hidden />
          Adicionar data
        </Button>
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
