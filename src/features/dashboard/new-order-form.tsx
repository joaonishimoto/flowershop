"use client";

import {
  CalendarHeart,
  MessageSquareText,
  Phone,
  Plus,
  Search,
  Store,
  TicketPercent,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { Customer } from "@/data/schemas/customer";
import {
  orderPaymentMethods,
  paymentMethodLabel,
  type Fulfillment,
  type Order,
  type OrderItem,
  type OrderSource,
  type PaymentMethod,
} from "@/data/schemas/order";
import { isOnSale } from "@/data/schemas/product";
import { Avatar } from "@/design-system/components/avatar";
import { Badge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import { Chip } from "@/design-system/components/chip";
import { ChoiceCards } from "@/design-system/components/choice-cards";
import { Dialog, SheetContent } from "@/design-system/components/dialog";
import { Field } from "@/design-system/components/field";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { Input, Textarea } from "@/design-system/components/input";
import { ItemPhoto } from "@/design-system/components/item-photo";
import { Kbd } from "@/design-system/components/kbd";
import { QuantityStepper } from "@/design-system/components/quantity-stepper";
import { Segmented } from "@/design-system/components/segmented";
import { Select } from "@/design-system/components/select";
import { StepHeading } from "@/design-system/components/step-heading";
import { Switch } from "@/design-system/components/switch";
import { toast } from "@/design-system/components/toast";
import { useOrdersStore } from "@/features/orders/orders-store";
import { cepDigits, formatCep, lookupCep } from "@/lib/cep";
import { cn } from "@/lib/cn";
import { daysBetween, nextYearly } from "@/lib/commemorative-dates";
import { findArea, placeLabel } from "@/lib/delivery-area";
import { slotLimitOn, slotLoad } from "@/lib/delivery-days";
import { formatCount, formatDayMonth, formatPrice, parsePrice } from "@/lib/format";
import { parseWindow } from "@/lib/order-deadline";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { customerStats, shiftDay } from "./metrics";
import { ProductThumb } from "./product-thumb";
import { useItemPhoto } from "./use-item-photo";
import { choiceFor, saleChoices, type SaleChoice } from "./sale-choices";

type Line = { choice: SaleChoice; quantity: number };
type WhichDay = "today" | "tomorrow" | "other";

const sourceOptions = [
  { value: "counter", label: "Balcão", icon: Store },
  { value: "phone", label: "Telefone", icon: Phone },
  { value: "whatsapp", label: "WhatsApp", icon: WhatsAppIcon },
] as const satisfies readonly { value: OrderSource; label: string; icon: unknown }[];

/** How many products the quick grid shows before the florist has to search. */
const QUICK_PICKS = 6;
/** An important date this close is worth saying out loud while the order is taken. */
const DATE_NEAR_DAYS = 30;

/** What a new order starts with, when it repeats something a customer already bought. */
export type OrderStart = { customer?: Pick<Customer, "name" | "phone">; items?: OrderItem[] };

type FormProps = { start: OrderStart; onDone: (order: Order | null) => void };

/** True when a key press happens while the person is typing somewhere. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

function Form({ start, onDone }: FormProps) {
  const { store, products, addOns, customers, delivery, today, orders } = useDashboard();
  const place = useOrdersStore((state) => state.place);
  const addCustomer = useDashboardStore((state) => state.addCustomer);
  const choices = saleChoices(
    products.map((product) => ({ ...product, available: isOnSale(product, today) })),
    addOns,
  );
  const imageOf = (productId: string) => products.find((item) => item.id === productId)?.image;
  const photoOf = useItemPhoto();
  const slots = delivery?.slots.filter((slot) => slot.available) ?? [];
  const areas = delivery?.neighborhoods.filter((area) => !area.pickup) ?? [];
  // The window that is running now, or the next one: what a walk-in customer means by "today".
  const [firstHour] = useState(() => new Date().getHours());
  const openSlot = slots.find((slot) => (parseWindow(slot.window)?.endHour ?? 24) > firstHour);
  const currentSlot = openSlot ?? slots[0];

  const [source, setSource] = useState<OrderSource>("counter");
  const [lines, setLines] = useState<Line[]>(() =>
    (start.items ?? []).flatMap((item) => {
      const choice = choiceFor(choices, item);
      return choice ? [{ choice, quantity: item.quantity }] : [];
    }),
  );
  const [search, setSearch] = useState("");
  const [name, setName] = useState(start.customer?.name ?? "");
  const [phone, setPhone] = useState(start.customer?.phone ?? "");
  const [fulfillment, setFulfillment] = useState<Fulfillment>("pickup");
  // After the last window of the day, the next chance is tomorrow morning.
  const [which, setWhich] = useState<WhichDay>(openSlot ? "today" : "tomorrow");
  const [otherDay, setOtherDay] = useState("");
  const [slotId, setSlotId] = useState(currentSlot?.id ?? "");
  const [areaId, setAreaId] = useState("");
  const [address, setAddress] = useState("");
  const [recipient, setRecipient] = useState("");
  const [card, setCard] = useState("");
  const [showCard, setShowCard] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>("pix");
  const [paid, setPaid] = useState(true);
  const [tried, setTried] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [discountText, setDiscountText] = useState("");
  const [showDiscount, setShowDiscount] = useState(false);
  const [cep, setCep] = useState("");
  const [cepNote, setCepNote] = useState<string | null>(null);
  const cepRequest = useRef<AbortController | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // "/" jumps to the product search, as in most tools the florist already knows.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || isTyping(event.target)) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const known = customers.find((customer) => customer.name === name && customer.phone === phone);
  const knownStats = known ? customerStats(orders, known) : null;
  const knownDate = known
    ? known.importantDates
        .map((item) => {
          const date = nextYearly(today, item.month, item.day);
          return { label: item.label, date, daysLeft: daysBetween(today, date) };
        })
        .filter((item) => item.daysLeft <= DATE_NEAR_DAYS)
        .sort((a, b) => a.daysLeft - b.daysLeft)[0]
    : undefined;
  const query = name.trim().toLowerCase();
  const suggestions =
    known || query.length < 2
      ? []
      : customers
          .filter(
            (customer) =>
              customer.name.toLowerCase().includes(query) || customer.phone.includes(query),
          )
          .slice(0, 4);

  // The shop's best sellers first: most orders are one of a handful of arrangements.
  const sold = new Map<string, number>();
  for (const order of orders)
    for (const item of order.items)
      sold.set(item.productId, (sold.get(item.productId) ?? 0) + item.quantity);
  const quickPicks = choices
    .filter((choice) => !choice.value.startsWith("addon|"))
    .filter(
      (choice, index, all) =>
        all.findIndex((other) => other.item.productId === choice.item.productId) === index,
    )
    .sort((a, b) => (sold.get(b.item.productId) ?? 0) - (sold.get(a.item.productId) ?? 0))
    .slice(0, QUICK_PICKS);
  const searchText = search.trim().toLowerCase();
  const results =
    searchText === ""
      ? []
      : choices.filter((choice) => choice.label.toLowerCase().includes(searchText)).slice(0, 6);

  const area = areas.find((item) => item.id === areaId);
  const slot = slots.find((item) => item.id === slotId);
  const tomorrow = shiftDay(today, 1);
  const day = which === "today" ? today : which === "tomorrow" ? tomorrow : otherDay;
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.choice.item.unitPrice * line.quantity, 0);
  const fee = fulfillment === "delivery" ? (area?.fee ?? 0) : 0;
  const limit = delivery && day ? slotLimitOn(delivery, day) : null;
  const discount = discountText.trim() === "" ? 0 : parsePrice(discountText);
  const total = Math.max(0, subtotal + fee - (discount ?? 0));
  const customValue = parsePrice(customPrice);
  const customReady = customName.trim().length >= 2 && customValue !== null && customValue > 0;

  const addCustom = () => {
    if (!customReady || customValue === null) return;
    const id = `custom-${crypto.randomUUID()}`;
    const label = customName.trim();
    setLines((current) => [
      ...current,
      {
        choice: { value: id, label, item: { productId: id, name: label, unitPrice: customValue } },
        quantity: 1,
      },
    ]);
    setCustomName("");
    setCustomPrice("");
    setShowCustom(false);
  };

  // The postcode picks the area and starts the address, as on the storefront.
  const changeCep = async (value: string) => {
    const next = formatCep(value);
    setCep(next);
    setCepNote(null);
    cepRequest.current?.abort();
    if (cepDigits(next).length !== 8) return;
    const controller = new AbortController();
    cepRequest.current = controller;
    setCepNote("Procurando o endereço…");
    const result = await lookupCep(next, controller.signal);
    if (controller.signal.aborted) return;
    if (result.status !== "found") {
      setCepNote(
        result.status === "unknown"
          ? "Não achamos esse CEP. Escolha a região na lista."
          : "Não deu para consultar o CEP agora. Escolha a região na lista.",
      );
      return;
    }
    const match = findArea(areas, result.place);
    setAreaId(match?.id ?? "");
    if (result.place.street && address.trim() === "") setAddress(`${result.place.street}, `);
    setCepNote(
      match
        ? `${placeLabel(result.place)} entra em ${match.name}.`
        : `${placeLabel(result.place)} está fora das suas regiões. Escolha a mais próxima se for entregar.`,
    );
  };

  const errors = {
    lines: lines.length === 0 ? "Escolha pelo menos um produto." : undefined,
    name: name.trim().length < 2 ? "Diga o nome de quem está comprando." : undefined,
    day: !day || day < today ? "Escolha um dia a partir de hoje." : undefined,
    area: fulfillment === "delivery" && !area ? "Escolha a região da entrega." : undefined,
    address:
      fulfillment === "delivery" && address.trim().length < 4
        ? "Diga o endereço da entrega."
        : undefined,
    discount:
      discount === null
        ? "Informe o desconto em reais, como 10,00."
        : discount > subtotal
          ? "O desconto não pode passar do valor dos produtos."
          : undefined,
  };
  const show = <Key extends keyof typeof errors>(key: Key) => (tried ? errors[key] : undefined);
  const missing = [
    errors.lines && "produto",
    errors.name && "cliente",
    (errors.day || errors.area || errors.address) && "entrega",
    errors.discount && "desconto",
  ].filter(Boolean);
  const whenDone = !errors.day && !errors.area && !errors.address && Boolean(slot);

  const addLine = (value: string) => {
    const choice = choices.find((item) => item.value === value);
    if (!choice) return;
    setLines((current) =>
      current.some((line) => line.choice.value === value)
        ? current.map((line) =>
            line.choice.value === value ? { ...line, quantity: line.quantity + 1 } : line,
          )
        : [...current, { choice, quantity: 1 }],
    );
  };
  const quantityOf = (productId: string) =>
    lines
      .filter((line) => line.choice.item.productId === productId)
      .reduce((sum, line) => sum + line.quantity, 0);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (Object.values(errors).some(Boolean) || !slot) return;

    const buyerName = name.trim();
    const order = place({
      storeId: store.id,
      buyerName,
      buyerPhone: phone.trim() || undefined,
      recipientName: recipient.trim() || buyerName,
      neighborhood: fulfillment === "pickup" ? "Retirada na loja" : (area?.name ?? ""),
      address: fulfillment === "pickup" ? undefined : address.trim(),
      deliveryDate: day,
      deliveryWindow: slot.window,
      items: lines.map((line) => ({ ...line.choice.item, quantity: line.quantity })),
      total,
      deliveryFee: fee,
      discount: discount ?? 0,
      cardMessage: card.trim() || undefined,
      anonymous: false,
      paymentMethod: payment,
      paid,
      fulfillment,
      source,
    });
    if (!known && phone.trim()) {
      addCustomer({
        id: `custom-${crypto.randomUUID()}`,
        storeId: store.id,
        name: buyerName,
        phone: phone.trim(),
        neighborhood: area?.name ?? "Retira na loja",
        importantDates: [],
      });
    }
    toast(`Pedido Nº ${order.number} criado`);
    onDone(order);
  };

  const nextNumber = orders.reduce((top, order) => Math.max(top, order.number), 0) + 1;
  const dayLabel =
    which === "today" ? "hoje" : which === "tomorrow" ? "amanhã" : day ? formatDayMonth(day) : "";
  const summary = [
    fulfillment === "pickup" ? `Retira ${dayLabel}` : `Entrega ${dayLabel}`,
    slot?.window,
    `${paymentMethodLabel[payment]}${paid ? ", pago" : ", a pagar"}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <SheetContent
      title="Novo pedido"
      description={`Comanda Nº ${nextNumber}`}
      size="lg"
      footerTone="receipt"
      toolbar={
        <div role="radiogroup" aria-label="Por onde o cliente pediu" className="flex gap-1.5">
          {sourceOptions.map((option) => {
            const Icon = option.icon;
            const on = source === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setSource(option.value)}
                className={cn(
                  "inline-flex h-(--c-control-height-sm) items-center gap-1.5 rounded-full border px-3 text-body-sm font-semibold focus-ring transition-colors duration-fast [&_svg]:size-4",
                  on
                    ? "border-accent-solid bg-accent-subtle text-accent-text"
                    : "border-border text-text-muted hover:border-border-strong hover:text-text",
                )}
              >
                <Icon aria-hidden />
                {option.label}
              </button>
            );
          })}
        </div>
      }
      onKeyDown={(event) => {
        // Cmd or Ctrl + Enter creates the order from any field.
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          formRef.current?.requestSubmit();
        }
      }}
      footer={
        <div className="flex w-full flex-col gap-3">
          <dl className="flex flex-col gap-1 text-body-sm tabular-nums">
            <div className="flex justify-between text-text-muted">
              <dt>{formatCount(itemCount, "item", "itens")}</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            {fulfillment === "delivery" ? (
              <div className="flex justify-between text-text-muted">
                <dt>Entrega{area ? ` · ${area.name}` : ""}</dt>
                <dd>{area ? (fee === 0 ? "grátis" : formatPrice(fee)) : "escolha a região"}</dd>
              </div>
            ) : null}
            {discount ? (
              <div className="flex justify-between text-accent-text">
                <dt>Desconto</dt>
                <dd>− {formatPrice(discount)}</dd>
              </div>
            ) : null}
          </dl>
          <div className="flex items-end gap-3 border-t border-dashed border-border-strong pt-3">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="font-heading text-callout leading-none font-bold tabular-nums">
                {formatPrice(total)}
              </span>
              <span
                className={cn(
                  "mt-1 truncate text-caption",
                  tried && missing.length > 0 ? "font-semibold text-danger" : "text-text-muted",
                )}
                aria-live="polite"
              >
                {tried && missing.length > 0 ? `Falta: ${missing.join(", ")}` : summary}
              </span>
            </div>
            <Button type="submit" form="new-order" size="lg">
              Criar pedido
              <Kbd className="max-sm:hidden">⌘ ↵</Kbd>
            </Button>
          </div>
        </div>
      }
    >
      <form
        ref={formRef}
        id="new-order"
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-7 pb-2"
      >
        <section aria-labelledby="step-items" className="flex flex-col gap-3">
          <StepHeading
            id="step-items"
            step={1}
            title="O que vai levar"
            done={lines.length > 0}
            aside={<Kbd className="text-text-muted max-sm:hidden">/</Kbd>}
          />

          {lines.length > 0 ? (
            <ul className="flex flex-col divide-y divide-border rounded-md border border-border bg-surface">
              {lines.map((line) => (
                <li key={line.choice.value} className="flex items-center gap-3 py-2 pr-1.5 pl-2">
                  <ItemPhoto image={photoOf(line.choice.item.productId)} size="sm" />
                  <span className="flex min-w-0 flex-1 flex-col text-body-sm">
                    <span className="truncate font-semibold">{line.choice.label}</span>
                    <span className="text-text-muted tabular-nums">
                      {formatPrice(line.choice.item.unitPrice * line.quantity)}
                    </span>
                  </span>
                  <QuantityStepper
                    label={line.choice.label}
                    value={line.quantity}
                    onChange={(quantity) =>
                      setLines((current) =>
                        current.map((item) =>
                          item.choice.value === line.choice.value ? { ...item, quantity } : item,
                        ),
                      )
                    }
                  />
                  <Button
                    variant="ghost"
                    className="w-(--c-control-height-md) shrink-0 px-0 text-text-muted"
                    aria-label={`Tirar ${line.choice.label}`}
                    onClick={() =>
                      setLines((current) =>
                        current.filter((item) => item.choice.value !== line.choice.value),
                      )
                    }
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
            />
            <Input
              ref={searchRef}
              type="search"
              aria-label="Buscar produto ou adicional"
              aria-invalid={show("lines") ? true : undefined}
              placeholder="Buscar produto ou adicional"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                // Enter takes the first match, so a known name is two keys away.
                if (event.key === "Enter" && results[0]) {
                  event.preventDefault();
                  addLine(results[0].value);
                  setSearch("");
                }
              }}
              autoComplete="off"
              className="pl-9"
            />
          </div>

          {searchText !== "" ? (
            results.length === 0 ? (
              <p className="text-body-sm text-text-muted">
                Nada com esse nome. Use um item sob medida.
              </p>
            ) : (
              <ul aria-label="Produtos encontrados" className="flex flex-col gap-1">
                {results.map((choice, index) => (
                  <li key={choice.value}>
                    <button
                      type="button"
                      onClick={() => {
                        addLine(choice.value);
                        setSearch("");
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left text-body-sm focus-ring transition-colors duration-fast hover:bg-brand-subtle",
                        index === 0 && "bg-surface-sunken",
                      )}
                    >
                      <ItemPhoto image={photoOf(choice.item.productId)} size="sm" />
                      <span className="min-w-0 flex-1 truncate font-semibold">{choice.label}</span>
                      <span className="text-text-muted tabular-nums">
                        {formatPrice(choice.item.unitPrice)}
                      </span>
                      {index === 0 ? <Kbd className="text-text-muted">↵</Kbd> : null}
                    </button>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <ul aria-label="Mais pedidos" className="grid grid-cols-3 gap-2">
              {quickPicks.map((choice) => {
                const count = quantityOf(choice.item.productId);
                return (
                  <li key={choice.value}>
                    <button
                      type="button"
                      onClick={() => addLine(choice.value)}
                      aria-label={`Adicionar ${choice.label}, ${formatPrice(choice.item.unitPrice)}`}
                      className={cn(
                        "group relative flex w-full flex-col overflow-hidden rounded-md border bg-surface text-left focus-ring transition-colors duration-fast hover:border-brand",
                        count > 0 ? "border-brand" : "border-border",
                      )}
                    >
                      <ProductThumb
                        image={imageOf(choice.item.productId)}
                        className="h-(--c-quick-pick-photo-height) w-full rounded-none"
                      />
                      <span className="flex flex-col px-2 py-1.5">
                        <span className="truncate text-caption font-semibold">
                          {choice.item.name}
                        </span>
                        <span className="text-caption text-text-muted tabular-nums">
                          {formatPrice(choice.item.unitPrice)}
                        </span>
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full text-caption font-bold tabular-nums shadow-sm",
                          count > 0
                            ? "animate-pop bg-accent-solid text-on-accent-solid"
                            : "bg-surface text-text opacity-0 transition-opacity duration-fast group-hover:opacity-100",
                        )}
                      >
                        {count > 0 ? count : <Plus className="size-3.5" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {show("lines") ? (
            <p role="alert" className="text-body-sm text-danger">
              {errors.lines}
            </p>
          ) : null}

          {showCustom ? (
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <Input
                  aria-label="Nome do item sob medida"
                  placeholder="Arranjo sob medida"
                  value={customName}
                  onChange={(event) => setCustomName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addCustom();
                    }
                  }}
                  autoComplete="off"
                  autoFocus
                />
              </div>
              <div className="w-28">
                <Input
                  aria-label="Preço do item sob medida, em reais"
                  placeholder="R$ 0,00"
                  inputMode="decimal"
                  className="text-right tabular-nums"
                  value={customPrice}
                  onChange={(event) => setCustomPrice(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addCustom();
                    }
                  }}
                />
              </div>
              <Button
                variant="secondary"
                className="w-(--c-control-height-md) shrink-0 px-0"
                aria-label="Adicionar o item sob medida"
                disabled={!customReady}
                onClick={addCustom}
              >
                <Plus aria-hidden />
              </Button>
              <Button
                variant="ghost"
                className="w-(--c-control-height-md) shrink-0 px-0 text-text-muted"
                aria-label="Desistir do item sob medida"
                onClick={() => setShowCustom(false)}
              >
                <X aria-hidden />
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="self-start text-brand-text"
              onClick={() => setShowCustom(true)}
            >
              <Plus aria-hidden />
              Item sob medida
            </Button>
          )}
        </section>

        <section aria-labelledby="step-customer" className="flex flex-col gap-3">
          <StepHeading
            id="step-customer"
            step={2}
            title="Para quem"
            done={name.trim().length >= 2}
          />
          {known && knownStats ? (
            <div className="flex items-start gap-3 rounded-md border border-border bg-surface p-3">
              <Avatar name={known.name} className="bg-accent-subtle text-accent-text" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold">{known.name}</span>
                  {knownStats.orders.length >= 2 ? (
                    <Badge tone="accentSoft">Cliente da casa</Badge>
                  ) : null}
                </div>
                <span className="text-body-sm text-text-muted tabular-nums">
                  {known.phone}
                  {knownStats.orders.length > 0
                    ? ` · ${formatCount(knownStats.orders.length, "pedido", "pedidos")} · ${formatPrice(knownStats.total)}`
                    : " · primeiro pedido"}
                </span>
                {knownDate ? (
                  <span className="flex items-center gap-1.5 text-body-sm font-semibold text-accent-text">
                    <CalendarHeart aria-hidden className="size-4" />
                    {knownDate.label} ·{" "}
                    {knownDate.daysLeft === 0
                      ? "é hoje"
                      : knownDate.daysLeft === 1
                        ? "amanhã"
                        : `em ${knownDate.daysLeft} dias`}
                  </span>
                ) : null}
                {known.notes ? (
                  <span className="text-body-sm text-text-muted italic">“{known.notes}”</span>
                ) : null}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setName("");
                  setPhone("");
                }}
              >
                Trocar
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Nome" error={show("name")}>
                  {(field) => (
                    <Input
                      {...field}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Nome do cliente"
                      autoComplete="off"
                    />
                  )}
                </Field>
                <Field label="WhatsApp" optional>
                  {(field) => (
                    <Input
                      {...field}
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      inputMode="tel"
                      placeholder="(11) 90000-0000"
                      autoComplete="off"
                    />
                  )}
                </Field>
              </div>
              {suggestions.length > 0 ? (
                <ul
                  aria-label="Clientes já cadastrados"
                  className="flex flex-col divide-y divide-border rounded-md border border-border bg-surface"
                >
                  {suggestions.map((customer) => (
                    <li key={customer.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setName(customer.name);
                          setPhone(customer.phone);
                        }}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left text-body-sm focus-ring transition-colors duration-fast hover:bg-brand-subtle"
                      >
                        <Avatar name={customer.name} size="sm" />
                        <span className="min-w-0 flex-1 truncate font-semibold">
                          {customer.name}
                        </span>
                        <span className="text-text-muted tabular-nums">{customer.phone}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </section>

        <section aria-labelledby="step-when" className="flex flex-col gap-3">
          <StepHeading id="step-when" step={3} title="Quando e como sai" done={whenDone} />
          <ChoiceCards
            label="Entrega ou retirada"
            value={fulfillment}
            onChange={setFulfillment}
            options={[
              {
                value: "pickup",
                label: "Retira na loja",
                description: "Sem taxa",
                icon: <Store />,
              },
              {
                value: "delivery",
                label: "Entrega",
                description: "Taxa pela região",
                icon: <Truck />,
              },
            ]}
          />
          <ChoiceCards
            label="Dia"
            layout="pills"
            value={which}
            onChange={setWhich}
            options={[
              { value: "today", label: "Hoje", description: formatDayMonth(today) },
              { value: "tomorrow", label: "Amanhã", description: formatDayMonth(tomorrow) },
              {
                value: "other",
                label: "Outro dia",
                description: which === "other" && otherDay ? formatDayMonth(otherDay) : undefined,
              },
            ]}
          />
          {which === "other" ? (
            <Field label="Dia" error={show("day")}>
              {(field) => (
                <Input
                  {...field}
                  type="date"
                  min={today}
                  value={otherDay}
                  onChange={(event) => setOtherDay(event.target.value)}
                  placeholder="dd/mm/aaaa"
                  className="max-w-48"
                />
              )}
            </Field>
          ) : null}
          {slots.length > 0 ? (
            <ChoiceCards
              label="Horário"
              layout="pills"
              value={slotId}
              onChange={setSlotId}
              options={slots.map((item) => {
                const taken = day ? slotLoad(orders, day, item.window) : 0;
                const full = limit !== null && taken >= limit;
                return {
                  value: item.id,
                  label: item.window,
                  description: limit !== null ? `${taken}/${limit}` : undefined,
                  warn: full,
                };
              })}
            />
          ) : null}
          {slot && limit !== null && day && slotLoad(orders, day, slot.window) >= limit ? (
            <p role="status" className="text-body-sm font-semibold text-warning">
              Este horário já está no limite de {limit} pedidos. Você ainda pode criar o pedido.
            </p>
          ) : null}
          {fulfillment === "delivery" ? (
            <div className="flex flex-col gap-3 rounded-md border border-border bg-surface p-3">
              <div className="grid grid-cols-5 gap-3">
                <div className="col-span-2">
                  <Field label="CEP" optional>
                    {(field) => (
                      <Input
                        {...field}
                        value={cep}
                        onChange={(event) => void changeCep(event.target.value)}
                        inputMode="numeric"
                        placeholder="00000-000"
                        autoComplete="off"
                        className="tabular-nums"
                      />
                    )}
                  </Field>
                </div>
                <div className="col-span-3">
                  <Field label="Região" error={show("area")}>
                    {(field) => (
                      <Select
                        {...field}
                        value={areaId}
                        onChange={(event) => setAreaId(event.target.value)}
                      >
                        <option value="">Escolha a região</option>
                        {areas.map((item) => (
                          <option key={item.id} value={item.id}>
                            {`${item.name} · ${item.fee === 0 ? "grátis" : formatPrice(item.fee)}`}
                          </option>
                        ))}
                      </Select>
                    )}
                  </Field>
                </div>
              </div>
              <p className="-mt-1 text-caption text-text-muted" aria-live="polite">
                {cepNote ?? "Com o CEP, a região e a rua entram sozinhas."}
              </p>
              <Field label="Endereço" error={show("address")}>
                {(field) => (
                  <Input
                    {...field}
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Rua, número e complemento"
                    autoComplete="off"
                  />
                )}
              </Field>
              <Field label="Quem recebe" optional>
                {(field) => (
                  <Input
                    {...field}
                    value={recipient}
                    onChange={(event) => setRecipient(event.target.value)}
                    placeholder={name.trim() ? `${name.trim()} mesmo` : "O próprio cliente"}
                    autoComplete="off"
                  />
                )}
              </Field>
            </div>
          ) : null}
        </section>

        <section aria-labelledby="step-payment" className="flex flex-col gap-3">
          <StepHeading id="step-payment" step={4} title="Pagamento e detalhes" done />
          <div className="flex items-center gap-3">
            <Segmented
              label="Forma de pagamento"
              value={payment}
              onChange={setPayment}
              className="flex-1"
              options={orderPaymentMethods.map((value) => ({
                value,
                label: paymentMethodLabel[value],
              }))}
            />
            <label className="flex shrink-0 items-center gap-2 text-body-sm font-semibold">
              <Switch
                label="Já está pago"
                checked={paid}
                onCheckedChange={(checked) => setPaid(checked)}
              />
              {paid ? "Pago" : "A pagar"}
            </label>
          </div>
          <div role="group" aria-label="Detalhes opcionais" className="flex flex-wrap gap-2">
            <Chip pressed={showCard} onClick={() => setShowCard((value) => !value)}>
              <MessageSquareText aria-hidden className="size-4" />
              Mensagem do cartão
            </Chip>
            <Chip
              pressed={showDiscount}
              onClick={() => {
                setShowDiscount((value) => !value);
                if (showDiscount) setDiscountText("");
              }}
            >
              <TicketPercent aria-hidden className="size-4" />
              Desconto
            </Chip>
          </div>
          {showCard ? (
            <Field label="Mensagem do cartão" optional>
              {(field) => (
                <Textarea
                  {...field}
                  value={card}
                  onChange={(event) => setCard(event.target.value)}
                  placeholder="Feliz aniversário, mãe! Com amor, Ana"
                  autoFocus
                />
              )}
            </Field>
          ) : null}
          {showDiscount ? (
            <Field label="Desconto (R$)" optional error={show("discount")}>
              {(field) => (
                <Input
                  {...field}
                  value={discountText}
                  onChange={(event) => setDiscountText(event.target.value)}
                  inputMode="decimal"
                  placeholder="10,00"
                  className="max-w-40 tabular-nums"
                  autoFocus
                />
              )}
            </Field>
          ) : null}
        </section>
      </form>
    </SheetContent>
  );
}

type NewOrderFormProps = {
  /** Null keeps the panel closed. An empty object starts a blank order. */
  start: OrderStart | null;
  onDone: (order: Order | null) => void;
};

/** Side panel to write down an order taken at the counter, by phone or on WhatsApp. */
export function NewOrderForm({ start, onDone }: NewOrderFormProps) {
  return (
    <Dialog open={start !== null} onOpenChange={(open) => (open ? undefined : onDone(null))}>
      {start ? <Form start={start} onDone={onDone} /> : null}
    </Dialog>
  );
}
