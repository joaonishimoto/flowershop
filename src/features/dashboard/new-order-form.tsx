"use client";

import { Plus, Store, Trash2, Truck } from "lucide-react";
import { useRef, useState } from "react";

import type { Customer } from "@/data/schemas/customer";
import {
  orderPaymentMethods,
  orderSourceLabel,
  paymentMethodLabel,
  type Fulfillment,
  type Order,
  type OrderItem,
  type OrderSource,
  type PaymentMethod,
} from "@/data/schemas/order";
import { isOnSale } from "@/data/schemas/product";
import { Button } from "@/design-system/components/button";
import { Checkbox } from "@/design-system/components/checkbox";
import { Dialog, SheetContent } from "@/design-system/components/dialog";
import { Field } from "@/design-system/components/field";
import { Input, Textarea } from "@/design-system/components/input";
import { QuantityStepper } from "@/design-system/components/quantity-stepper";
import { Segmented } from "@/design-system/components/segmented";
import { Select } from "@/design-system/components/select";
import { toast } from "@/design-system/components/toast";
import { useOrdersStore } from "@/features/orders/orders-store";
import { cepDigits, formatCep, lookupCep } from "@/lib/cep";
import { findArea, placeLabel } from "@/lib/delivery-area";
import { slotLimitOn, slotLoad } from "@/lib/delivery-days";
import { formatPrice, parsePrice } from "@/lib/format";
import { parseWindow } from "@/lib/order-deadline";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { shiftDay } from "./metrics";
import { choiceFor, saleChoices, type SaleChoice } from "./sale-choices";

const manualSources = ["counter", "phone", "whatsapp"] as const satisfies readonly OrderSource[];
type Line = { choice: SaleChoice; quantity: number };
type WhichDay = "today" | "tomorrow" | "other";

/** What a new order starts with, when it repeats something a customer already bought. */
export type OrderStart = { customer?: Pick<Customer, "name" | "phone">; items?: OrderItem[] };

type FormProps = { start: OrderStart; onDone: (order: Order | null) => void };

function Form({ start, onDone }: FormProps) {
  const { store, products, addOns, customers, delivery, today, orders } = useDashboard();
  const place = useOrdersStore((state) => state.place);
  const addCustomer = useDashboardStore((state) => state.addCustomer);
  const choices = saleChoices(
    products.map((product) => ({ ...product, available: isOnSale(product, today) })),
    addOns,
  );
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
  const [payment, setPayment] = useState<PaymentMethod>("pix");
  const [paid, setPaid] = useState(true);
  const [tried, setTried] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [discountText, setDiscountText] = useState("");
  const [cep, setCep] = useState("");
  const [cepNote, setCepNote] = useState<string | null>(null);
  const cepRequest = useRef<AbortController | null>(null);

  const known = customers.find((customer) => customer.name === name && customer.phone === phone);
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

  const area = areas.find((item) => item.id === areaId);
  const slot = slots.find((item) => item.id === slotId);
  const day = which === "today" ? today : which === "tomorrow" ? shiftDay(today, 1) : otherDay;
  const subtotal = lines.reduce((sum, line) => sum + line.choice.item.unitPrice * line.quantity, 0);
  const fee = fulfillment === "delivery" ? (area?.fee ?? 0) : 0;
  const limit = delivery && day ? slotLimitOn(delivery, day) : null;
  const load = slot && day ? slotLoad(orders, day, slot.window) : 0;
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

  return (
    <SheetContent
      title="Novo pedido"
      description="Para vendas no balcão, por telefone ou pelo WhatsApp."
      footer={
        <>
          <span className="mr-auto flex flex-col text-body-sm">
            <span className="text-text-muted">Total</span>
            <strong className="text-heading tabular-nums">{formatPrice(total)}</strong>
          </span>
          <Button variant="ghost" onClick={() => onDone(null)}>
            Cancelar
          </Button>
          <Button type="submit" form="new-order">
            Criar pedido
          </Button>
        </>
      }
    >
      <form id="new-order" noValidate onSubmit={submit} className="flex flex-col gap-5">
        <Segmented
          label="Por onde o cliente pediu"
          value={source}
          onChange={setSource}
          options={manualSources.map((value) => ({ value, label: orderSourceLabel[value] }))}
        />

        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-1.5 text-body-sm font-semibold">Produtos</legend>
          {lines.map((line) => (
            <div key={line.choice.value} className="flex items-center gap-2 text-body-sm">
              <span className="flex min-w-0 flex-1 flex-col">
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
                className="w-(--c-control-height-md) shrink-0 px-0"
                aria-label={`Tirar ${line.choice.label}`}
                onClick={() =>
                  setLines((current) =>
                    current.filter((item) => item.choice.value !== line.choice.value),
                  )
                }
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
          ))}
          <Select
            aria-label="Adicionar produto"
            aria-invalid={show("lines") ? true : undefined}
            value=""
            onChange={(event) => addLine(event.target.value)}
          >
            <option value="">Adicionar produto</option>
            {choices.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {`${choice.label} · ${formatPrice(choice.item.unitPrice)}`}
              </option>
            ))}
          </Select>
          {show("lines") ? (
            <p role="alert" className="text-body-sm text-danger">
              {errors.lines}
            </p>
          ) : null}
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <Input
                aria-label="Nome do item avulso"
                placeholder="Item avulso, como arranjo sob medida"
                value={customName}
                onChange={(event) => setCustomName(event.target.value)}
                autoComplete="off"
              />
            </div>
            <div className="w-24">
              <Input
                aria-label="Preço do item avulso, em reais"
                placeholder="0,00"
                inputMode="decimal"
                className="text-right tabular-nums"
                value={customPrice}
                onChange={(event) => setCustomPrice(event.target.value)}
              />
            </div>
            <Button
              variant="secondary"
              className="w-(--c-control-height-md) shrink-0 px-0"
              aria-label="Adicionar o item avulso"
              disabled={!customReady}
              onClick={addCustom}
            >
              <Plus aria-hidden />
            </Button>
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Cliente" error={show("name")}>
              {(field) => (
                <Input
                  {...field}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Nome"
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
            <ul aria-label="Clientes já cadastrados" className="flex flex-wrap gap-1.5">
              {suggestions.map((customer) => (
                <li key={customer.id}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setName(customer.name);
                      setPhone(customer.phone);
                    }}
                  >
                    {customer.name}
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
          {known ? <p className="text-body-sm text-text-muted">Cliente já cadastrado.</p> : null}
        </div>

        <fieldset className="flex min-w-0 flex-col gap-3">
          <legend className="mb-1.5 text-body-sm font-semibold">Como o pedido sai</legend>
          <Segmented
            label="Entrega ou retirada"
            value={fulfillment}
            onChange={setFulfillment}
            options={[
              {
                value: "pickup",
                label: (
                  <>
                    <Store aria-hidden />
                    Retira na loja
                  </>
                ),
              },
              {
                value: "delivery",
                label: (
                  <>
                    <Truck aria-hidden />
                    Entrega
                  </>
                ),
              },
            ]}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Segmented
              label="Dia"
              value={which}
              onChange={setWhich}
              options={[
                { value: "today", label: "Hoje" },
                { value: "tomorrow", label: "Amanhã" },
                { value: "other", label: "Outro" },
              ]}
            />
            <Select
              aria-label="Horário"
              value={slotId}
              onChange={(event) => setSlotId(event.target.value)}
            >
              {slots.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.window}
                </option>
              ))}
            </Select>
          </div>
          {limit !== null && load >= limit ? (
            <p role="status" className="text-body-sm font-semibold text-warning">
              Este horário já tem {load} {load === 1 ? "pedido" : "pedidos"}, no limite de {limit}.
              Você ainda pode criar o pedido.
            </p>
          ) : null}
          {which === "other" ? (
            <Field label="Dia" error={show("day")}>
              {(field) => (
                <Input
                  {...field}
                  type="date"
                  min={today}
                  value={otherDay}
                  onChange={(event) => setOtherDay(event.target.value)}
                />
              )}
            </Field>
          ) : null}
          {fulfillment === "delivery" ? (
            <>
              <Field
                label="CEP"
                optional
                hint={cepNote ?? "Com o CEP, a região e a rua entram sozinhas."}
              >
                {(field) => (
                  <Input
                    {...field}
                    value={cep}
                    onChange={(event) => void changeCep(event.target.value)}
                    inputMode="numeric"
                    placeholder="00000-000"
                    autoComplete="off"
                    className="max-w-40 tabular-nums"
                  />
                )}
              </Field>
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
              <Field label="Quem recebe" optional hint="Em branco, é o próprio cliente.">
                {(field) => (
                  <Input
                    placeholder="Nome de quem vai receber"
                    {...field}
                    value={recipient}
                    onChange={(event) => setRecipient(event.target.value)}
                    autoComplete="off"
                  />
                )}
              </Field>
            </>
          ) : null}
        </fieldset>

        <Field label="Mensagem do cartão" optional>
          {(field) => (
            <Textarea
              placeholder="Mensagem que vai no cartão"
              {...field}
              value={card}
              onChange={(event) => setCard(event.target.value)}
            />
          )}
        </Field>

        <fieldset className="flex min-w-0 flex-col gap-3">
          <legend className="mb-1.5 text-body-sm font-semibold">Pagamento</legend>
          <Segmented
            label="Forma de pagamento"
            value={payment}
            onChange={setPayment}
            options={orderPaymentMethods.map((value) => ({
              value,
              label: paymentMethodLabel[value],
            }))}
          />
          <Field label="Desconto (R$)" optional error={show("discount")}>
            {(field) => (
              <Input
                {...field}
                value={discountText}
                onChange={(event) => setDiscountText(event.target.value)}
                inputMode="decimal"
                placeholder="0,00"
                className="max-w-40 tabular-nums"
              />
            )}
          </Field>
          <Checkbox
            label="Já está pago"
            description="Desmarque se o cliente paga depois ou na entrega."
            checked={paid}
            onCheckedChange={(checked) => setPaid(checked === true)}
          />
        </fieldset>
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
