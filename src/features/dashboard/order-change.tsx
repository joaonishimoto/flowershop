"use client";

import { Ban, Pencil, Store, Trash2, Truck } from "lucide-react";
import { useState } from "react";

import { cancelReasons, type Order, type OrderEdit } from "@/data/schemas/order";
import { Alert } from "@/design-system/components/alert";
import { Button } from "@/design-system/components/button";
import { Checkbox } from "@/design-system/components/checkbox";
import { ChoiceCards } from "@/design-system/components/choice-cards";
import { Dialog, DialogContent } from "@/design-system/components/dialog";
import { Field } from "@/design-system/components/field";
import { ItemPhoto } from "@/design-system/components/item-photo";
import { Input, Textarea } from "@/design-system/components/input";
import { QuantityStepper } from "@/design-system/components/quantity-stepper";
import { Select } from "@/design-system/components/select";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { formatPrice } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { useItemPhoto } from "./use-item-photo";

type ChangeProps = { order: Order; open: boolean; onClose: () => void };

/** Calls an order off, asking only for the reason. It can be reopened afterwards. */
export function CancelOrder({ order, open, onClose }: ChangeProps) {
  const cancelOrder = useDashboardStore((state) => state.cancelOrder);
  const reopenOrder = useDashboardStore((state) => state.reopenOrder);
  const [reason, setReason] = useState<string>(cancelReasons[0]);
  const [note, setNote] = useState("");
  const photoOf = useItemPhoto();

  const confirm = () => {
    cancelOrder(order.id, [reason, note.trim()].filter(Boolean).join(": "));
    onClose();
    toast(
      `Pedido Nº ${order.number} cancelado`,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          reopenOrder(order.id);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent
        title={`Cancelar o pedido Nº ${order.number}`}
        description="O pedido sai da fila, da produção, das entregas e dos números."
        icon={<Ban />}
        tone="danger"
        footerNote="Dá para reabrir depois."
        footer={
          <>
            <Button variant="ghost" onClick={onClose}>
              Manter o pedido
            </Button>
            <Button variant="danger" onClick={confirm}>
              Cancelar o pedido
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-3 rounded-md border border-border bg-surface p-3 text-body-sm">
          <ItemPhoto image={photoOf(order.items[0]?.productId ?? "")} size="sm" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-semibold">
              {order.items[0]?.name}
              {order.items.length > 1 ? ` +${order.items.length - 1}` : ""}
            </span>
            <span className="truncate text-text-muted">
              {order.buyerName} · {order.deliveryWindow}
            </span>
          </span>
          <span className="font-semibold tabular-nums">{formatPrice(order.total)}</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-body-sm font-semibold">Motivo</span>
          <ChoiceCards
            label="Motivo"
            layout="pills"
            value={reason}
            onChange={setReason}
            options={cancelReasons.map((item) => ({ value: item, label: item }))}
          />
        </div>
        <Field label="Observação" optional>
          {(field) => (
            <Input
              {...field}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Algo para lembrar depois"
              autoComplete="off"
            />
          )}
        </Field>
        {order.paid === false ? null : (
          <Alert tone="warning" title="Este pedido já foi pago">
            Combine a devolução de {formatPrice(order.total)} com {order.buyerName}.
          </Alert>
        )}
      </DialogContent>
    </Dialog>
  );
}

const PICKUP_AREA = "Retirada na loja";

function EditFields({ order, onClose }: Omit<ChangeProps, "open">) {
  const photoOf = useItemPhoto();
  const { delivery, today } = useDashboard();
  const saved = useDashboardStore((state) => state.orderEdits[order.id]);
  const saveOrderEdit = useDashboardStore((state) => state.saveOrderEdit);
  const areas = delivery?.neighborhoods.filter((area) => !area.pickup) ?? [];
  const windows = [
    ...new Set([
      order.deliveryWindow,
      ...(delivery?.slots.filter((slot) => slot.available).map((slot) => slot.window) ?? []),
    ]),
  ];

  const [fulfillment, setFulfillment] = useState(order.fulfillment ?? "delivery");
  const [day, setDay] = useState(order.deliveryDate);
  const [window, setWindow] = useState(order.deliveryWindow);
  const [areaName, setAreaName] = useState(
    order.fulfillment === "pickup" ? "" : order.neighborhood,
  );
  const [address, setAddress] = useState(order.address ?? "");
  const [recipient, setRecipient] = useState(order.recipientName);
  const [phone, setPhone] = useState(order.recipientPhone ?? "");
  const [card, setCard] = useState(order.cardMessage ?? "");
  const [anonymous, setAnonymous] = useState(order.anonymous);
  const [items, setItems] = useState(order.items);
  const [tried, setTried] = useState(false);

  const pickup = fulfillment === "pickup";
  const area = areas.find((item) => item.name === areaName);
  // An area the shop no longer lists keeps the fee the order came in with.
  const fee = pickup
    ? 0
    : (area?.fee ?? (areaName === order.neighborhood ? (order.deliveryFee ?? 0) : 0));
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const total = Math.max(0, subtotal + fee - (order.discount ?? 0));
  const areaNames = [
    ...new Set([...(areaName ? [areaName] : []), ...areas.map((item) => item.name)]),
  ];

  const errors = {
    day: !day ? "Escolha o dia." : undefined,
    area: !pickup && !areaName ? "Escolha a região da entrega." : undefined,
    address: !pickup && address.trim().length < 4 ? "Diga o endereço da entrega." : undefined,
    recipient: recipient.trim().length < 2 ? "Diga quem recebe." : undefined,
  };
  const show = <Key extends keyof typeof errors>(key: Key) => (tried ? errors[key] : undefined);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (Object.values(errors).some(Boolean)) return;
    const edit: OrderEdit = {
      fulfillment,
      deliveryDate: day,
      deliveryWindow: window,
      neighborhood: pickup ? PICKUP_AREA : areaName,
      address: pickup ? undefined : address.trim(),
      deliveryFee: fee,
      recipientName: recipient.trim(),
      recipientPhone: phone.trim() || undefined,
      cardMessage: card.trim() || undefined,
      anonymous,
      items,
      total,
    };
    saveOrderEdit(order.id, edit);
    onClose();
    toast(
      `Pedido Nº ${order.number} atualizado`,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          saveOrderEdit(order.id, saved ?? null);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  return (
    <DialogContent
      title={`Editar o pedido Nº ${order.number}`}
      description={`Pedido de ${order.buyerName}`}
      icon={<Pencil />}
    >
      <form noValidate onSubmit={submit} className="flex min-w-0 flex-col gap-4">
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-1.5 text-body-sm font-semibold">Itens</legend>
          <ul className="flex flex-col gap-2">
            {items.map((item, index) => (
              <li key={`${item.productId}-${item.variant}`} className="flex items-center gap-2">
                <ItemPhoto image={photoOf(item.productId)} size="sm" />
                <span className="flex min-w-0 flex-1 flex-col text-body-sm">
                  <span className="truncate font-semibold">{item.name}</span>
                  <span className="text-text-muted">
                    {[item.variant, formatPrice(item.unitPrice)].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <QuantityStepper
                  label={item.name}
                  value={item.quantity}
                  onChange={(quantity) =>
                    setItems((all) =>
                      all.map((entry, at) => (at === index ? { ...entry, quantity } : entry)),
                    )
                  }
                />
                <Button
                  variant="ghost"
                  className="w-(--c-control-height-md) shrink-0 px-0"
                  aria-label={`Tirar ${item.name}`}
                  disabled={items.length === 1}
                  onClick={() => setItems((all) => all.filter((_, at) => at !== index))}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        </fieldset>

        <ChoiceCards
          label="Entrega ou retirada"
          value={fulfillment}
          onChange={setFulfillment}
          options={[
            { value: "delivery", label: "Entrega", icon: <Truck /> },
            { value: "pickup", label: "Retira na loja", icon: <Store /> },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Dia"
            error={show("day")}
            hint={day && day < today ? "Este dia já passou." : undefined}
          >
            {(field) => (
              <Input
                {...field}
                type="date"
                value={day}
                onChange={(event) => setDay(event.target.value)}
              />
            )}
          </Field>
          <Field label="Horário">
            {(field) => (
              <Select {...field} value={window} onChange={(event) => setWindow(event.target.value)}>
                {windows.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        {pickup ? null : (
          <>
            <Field label="Região" error={show("area")}>
              {(field) => (
                <Select
                  {...field}
                  value={areaName}
                  onChange={(event) => setAreaName(event.target.value)}
                >
                  <option value="">Escolha a região</option>
                  {areaNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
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
          </>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Quem recebe" error={show("recipient")}>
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
          <Field label="Telefone de quem recebe" optional>
            {(field) => (
              <Input
                {...field}
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="(00) 90000-0000"
                autoComplete="off"
              />
            )}
          </Field>
        </div>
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
        <Checkbox
          label="Entrega anônima"
          checked={anonymous}
          onCheckedChange={(checked) => setAnonymous(checked === true)}
        />

        <p className="flex justify-between gap-4 border-t border-border pt-3 font-semibold">
          <span>Total{fee > 0 ? ` (com ${formatPrice(fee)} de entrega)` : ""}</span>
          <span className="tabular-nums">{formatPrice(total)}</span>
        </p>
        {total !== order.total ? (
          <Alert tone="warning" title={`O total era ${formatPrice(order.total)}`}>
            {order.paid === false
              ? "O cliente ainda vai pagar: avise o novo valor."
              : `Acerte a diferença de ${formatPrice(Math.abs(total - order.total))} com o cliente.`}
          </Alert>
        ) : null}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Voltar
          </Button>
          <Button type="submit">Salvar as mudanças</Button>
        </div>
      </form>
    </DialogContent>
  );
}

/** Corrects what changed after the order came in: the items, the day, the place, who receives it. */
export function EditOrder({ order, open, onClose }: ChangeProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      {open ? <EditFields order={order} onClose={onClose} /> : null}
    </Dialog>
  );
}
