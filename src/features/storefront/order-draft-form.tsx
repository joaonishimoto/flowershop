"use client";

import { RadioGroup } from "radix-ui";
import { useState, type ReactNode } from "react";

import { Checkbox } from "@/design-system/components/checkbox";
import { Field } from "@/design-system/components/field";
import { Input, Textarea } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import { buildDeliveryDays, pickDeliveryDate } from "@/lib/delivery-days";
import { formatDayMonth, formatLongDate, formatPriceShort, formatWeekday } from "@/lib/format";
import { useNow } from "@/lib/use-now";

import { useCartStore, useOrderDraft } from "./cart-store";
import { useStorefront } from "./storefront-provider";

const CARD_MAX_LENGTH = 240;

function Block({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-4 border-t border-border pt-6">
      <legend className="float-left flex w-full items-center gap-3 font-heading text-heading">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand font-sans text-body-sm font-semibold text-on-brand">
          {number}
        </span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

const dayOption =
  "flex flex-col items-center gap-0.5 rounded-md border border-border bg-surface px-2 py-2.5 focus-ring transition-colors duration-base hover:border-border-strong data-[state=checked]:border-brand data-[state=checked]:bg-brand-subtle data-[state=checked]:ring-1 data-[state=checked]:ring-brand disabled:cursor-not-allowed disabled:opacity-50";

type DayMode = "today" | "tomorrow" | "other";

/**
 * The order in three short blocks, inside the cart: delivery, who receives it
 * and who is buying. Every answer is kept, so the checkout opens filled in.
 */
export function OrderDraftForm() {
  const { storeId, delivery, content } = useStorefront();
  const draft = useOrderDraft(storeId);
  const neighborhoodId = useCartStore((state) => state.neighborhoodIds[storeId]) ?? "";
  const saveDraft = useCartStore((state) => state.saveDraft);
  const setNeighborhood = useCartStore((state) => state.setNeighborhood);
  const now = useNow();
  const [pickingOther, setPickingOther] = useState(false);

  // The days depend on the clock, which only exists once the page is live.
  if (!now) return null;

  const save = (values: Parameters<typeof saveDraft>[1]) => saveDraft(storeId, values);
  const days = buildDeliveryDays(now, delivery);
  const [today, tomorrow, ...later] = days;
  const date = pickDeliveryDate(days, draft.date);
  const mode: DayMode =
    pickingOther || (date !== today?.date && date !== tomorrow?.date)
      ? "other"
      : date === today?.date
        ? "today"
        : "tomorrow";
  const slots = delivery.slots.filter((slot) => slot.available);
  const slotId = slots.find((slot) => slot.id === draft.slotId)?.id ?? slots[0]?.id ?? "";
  const pickup = delivery.neighborhoods.find((item) => item.id === neighborhoodId)?.pickup;

  const chooseMode = (value: string) => {
    setPickingOther(value === "other");
    if (value === "today" && today) save({ date: today.date });
    if (value === "tomorrow" && tomorrow) save({ date: tomorrow.date });
    if (value === "other") save({ date: later.find((day) => day.available)?.date ?? draft.date });
  };

  return (
    <form
      noValidate
      aria-label="Dados do pedido"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col gap-6"
    >
      <Block number={1} title="Entrega">
        <div className="flex flex-col gap-1.5">
          <span id="quando" className="text-body-sm font-semibold">
            Quando
          </span>
          <RadioGroup.Root
            aria-labelledby="quando"
            value={mode}
            onValueChange={chooseMode}
            className="grid grid-cols-3 gap-2"
          >
            <RadioGroup.Item value="today" disabled={!today?.available} className={dayOption}>
              <span className="font-semibold">Hoje</span>
              <span className="text-body-sm text-text-muted">
                {today?.available ? `até ${delivery.sameDayCutoffHour}h` : "encerrado"}
              </span>
            </RadioGroup.Item>
            <RadioGroup.Item value="tomorrow" disabled={!tomorrow?.available} className={dayOption}>
              <span className="font-semibold">Amanhã</span>
              <span className="text-body-sm text-text-muted">
                {tomorrow?.available
                  ? `${formatWeekday(tomorrow.date)}, ${formatDayMonth(tomorrow.date)}`
                  : "fechado"}
              </span>
            </RadioGroup.Item>
            <RadioGroup.Item value="other" className={dayOption}>
              <span className="font-semibold">Outro dia</span>
              <span className="text-body-sm text-text-muted">escolher</span>
            </RadioGroup.Item>
          </RadioGroup.Root>
        </div>
        {mode === "other" ? (
          <Field label="Data">
            {(control) => (
              <Select
                {...control}
                value={date ?? ""}
                onChange={(event) => save({ date: event.target.value })}
              >
                {later.map((day) => (
                  <option key={day.date} value={day.date} disabled={!day.available}>
                    {formatLongDate(day.date)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        ) : null}
        <Field label="Turno">
          {(control) => (
            <Select
              {...control}
              value={slotId}
              onChange={(event) => save({ slotId: event.target.value })}
            >
              {slots.map((slot) => (
                <option key={slot.id} value={slot.id}>
                  {slot.label} ({slot.window})
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Região">
          {(control) => (
            <Select
              {...control}
              value={neighborhoodId}
              onChange={(event) => setNeighborhood(storeId, event.target.value)}
            >
              <option value="">Escolha a região</option>
              {delivery.neighborhoods.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.fee === 0 ? "grátis" : formatPriceShort(item.fee)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {pickup ? null : (
          <Field label="Endereço de entrega">
            {(control) => (
              <Input
                {...control}
                value={draft.street}
                onChange={(event) => save({ street: event.target.value })}
                autoComplete="street-address"
                placeholder="Rua, número, bairro, apto"
              />
            )}
          </Field>
        )}
      </Block>

      <Block number={2} title="Quem recebe">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome de quem recebe">
            {(control) => (
              <Input
                {...control}
                value={draft.recipientName}
                onChange={(event) => save({ recipientName: event.target.value })}
                autoComplete="off"
                placeholder="Maria Silva"
              />
            )}
          </Field>
          <Field label="Telefone">
            {(control) => (
              <Input
                {...control}
                type="tel"
                inputMode="tel"
                value={draft.recipientPhone}
                onChange={(event) => save({ recipientPhone: event.target.value })}
                autoComplete="off"
                placeholder="(00) 90000-0000"
              />
            )}
          </Field>
        </div>
        <Field label="Mensagem do cartão" hint="Escrita à mão, grátis.">
          {(control) => (
            <Textarea
              {...control}
              value={draft.cardText}
              maxLength={CARD_MAX_LENGTH}
              onChange={(event) => save({ cardText: event.target.value })}
              placeholder="Feliz aniversário, mãe! Com amor, Ana"
            />
          )}
        </Field>
        <div className="-mt-2 flex items-center gap-3">
          <div
            role="group"
            aria-label="Sugestões de mensagem"
            className="scrollbar-none flex min-w-0 flex-1 gap-1.5 overflow-x-auto p-1"
          >
            {content.cardSuggestions.map((suggestion) => (
              <button
                key={suggestion.label}
                type="button"
                onClick={() => save({ cardText: suggestion.text })}
                className="shrink-0 rounded-full border border-border bg-surface px-3 py-1 text-body-sm text-text-muted focus-ring transition-colors duration-base hover:border-border-strong hover:text-text"
              >
                {suggestion.label}
              </button>
            ))}
          </div>
          <span className="shrink-0 text-body-sm text-text-muted tabular-nums">
            <span className="sr-only">Caracteres usados: </span>
            {draft.cardText.length}/{CARD_MAX_LENGTH}
          </span>
        </div>
        <Checkbox
          checked={draft.anonymous}
          onCheckedChange={(checked) => save({ anonymous: checked === true })}
          label="Entrega anônima"
          description="O cartão vai sem o seu nome."
        />
      </Block>

      <Block number={3} title="Seus dados">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Seu nome">
            {(control) => (
              <Input
                {...control}
                value={draft.buyerName}
                onChange={(event) => save({ buyerName: event.target.value })}
                autoComplete="name"
                placeholder="Seu nome e sobrenome"
              />
            )}
          </Field>
          <Field label="Seu WhatsApp">
            {(control) => (
              <Input
                {...control}
                type="tel"
                inputMode="tel"
                value={draft.buyerPhone}
                onChange={(event) => save({ buyerPhone: event.target.value })}
                autoComplete="tel"
                placeholder="(00) 90000-0000"
              />
            )}
          </Field>
        </div>
      </Block>
    </form>
  );
}
