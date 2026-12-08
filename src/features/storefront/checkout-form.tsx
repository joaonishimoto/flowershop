"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CreditCard, Lock, QrCode, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { RadioGroup } from "radix-ui";
import { useEffect, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { paymentMethods } from "@/data/schemas/order";
import { Alert } from "@/design-system/components/alert";
import { Button } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { Skeleton } from "@/design-system/components/skeleton";
import { toast } from "@/design-system/components/toast";
import { useOrdersStore } from "@/features/orders/orders-store";
import { LinkButton } from "@/features/shell/link-button";
import { placeKey } from "@/lib/delivery-area";
import { buildDeliveryDays, pickDeliveryDate } from "@/lib/delivery-days";
import { formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";

import { CardMessageField } from "./card-message-field";
import { useCartReady, useCartStore, useOrderDraft } from "./cart-store";
import { DeliveryLocator } from "./delivery-locator";
import { DeliverySlotPicker } from "./delivery-slot-picker";
import { OrderSummary } from "./order-summary";
import { useStorefront } from "./storefront-provider";
import { usePricedCart, type StorefrontData } from "./use-priced-cart";
import { useSlotIsFull } from "./use-slot-load";

const phone = z
  .string()
  .trim()
  .regex(/^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/, "Informe um telefone com DDD, como (11) 98888-7777");

const checkoutFields = z.object({
  buyerName: z.string().trim().min(3, "Informe seu nome"),
  buyerPhone: phone,
  recipientName: z.string().trim().min(3, "Informe o nome de quem vai receber"),
  recipientPhone: phone,
  street: z.string().trim(),
  complement: z.string().trim(),
  neighborhoodId: z.string().min(1, "Informe o CEP ou escolha a região"),
  delivery: z
    .object({ date: z.string().nullable(), slotId: z.string().nullable() })
    .refine(
      (value) => value.date !== null && value.slotId !== null,
      "Escolha o dia e o turno da entrega",
    ),
  card: z.object({ text: z.string(), anonymous: z.boolean() }),
  paymentMethod: z.enum(paymentMethods),
});
type CheckoutValues = z.infer<typeof checkoutFields>;

/** The address is only asked for when the order is delivered, not collected at the shop. */
const checkoutSchema = (pickupIds: readonly string[]) =>
  checkoutFields.refine(
    (values) => pickupIds.includes(values.neighborhoodId) || values.street.length >= 5,
    { path: ["street"], message: "Informe rua e número" },
  );

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`etapa-${number}`} className="flex min-w-0 flex-col gap-4">
      <h2
        id={`etapa-${number}`}
        className="flex items-center gap-3 font-heading text-heading font-semibold"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-subtle font-sans text-body-sm text-brand-text">
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

const paymentOptions = [
  { id: "pix", label: "Pix", detail: "Aprovação na hora", icon: QrCode },
  { id: "card", label: "Cartão de crédito", detail: "Em até 3x sem juros", icon: CreditCard },
] as const;

/** Waits for the saved cart, so the form opens with what the customer already answered. */
export function CheckoutForm(loaded: StorefrontData) {
  // Delivery, products and extras come from the page's provider, which knows what the shop changed.
  const { delivery, products, addOns } = useStorefront();
  const data = { ...loaded, delivery, products, addOns };
  const cart = usePricedCart(data);
  const ready = useCartReady();
  const [placing, setPlacing] = useState(false);

  if (!cart.hydrated || !ready) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true" aria-label="Carregando o checkout">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (cart.lines.length === 0 && !placing) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Sua cesta está vazia"
        description="Adicione um produto antes de finalizar o pedido."
        action={<LinkButton href={routes.catalog(data.slug)}>Ver catálogo</LinkButton>}
      />
    );
  }

  return <CheckoutFields data={data} placing={placing} onPlacing={() => setPlacing(true)} />;
}

function CheckoutFields({
  data,
  placing,
  onPlacing,
}: {
  data: StorefrontData;
  placing: boolean;
  onPlacing: () => void;
}) {
  const { storeId, slug, delivery } = data;
  const router = useRouter();
  const cart = usePricedCart(data);
  const draft = useOrderDraft(storeId);
  const place = useCartStore((state) => state.places[storeId]);
  const clearCart = useCartStore((state) => state.clear);
  const placeOrder = useOrdersStore((state) => state.place);
  // Read once, when the form opens, so the list does not shift while the customer types.
  const [days] = useState(() => buildDeliveryDays(new Date(), delivery));
  const openSlots = delivery.slots.filter((slot) => slot.available);
  const pickupIds = delivery.neighborhoods.filter((item) => item.pickup).map((item) => item.id);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, submitCount },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema(pickupIds)),
    defaultValues: {
      buyerName: draft.buyerName,
      buyerPhone: draft.buyerPhone,
      recipientName: draft.recipientName,
      recipientPhone: draft.recipientPhone,
      street: draft.street,
      complement: "",
      neighborhoodId: cart.neighborhood?.id ?? "",
      delivery: {
        date: pickDeliveryDate(days, draft.date),
        slotId: openSlots.find((slot) => slot.id === draft.slotId)?.id ?? openSlots[0]?.id ?? null,
      },
      card: { text: draft.cardText, anonymous: draft.anonymous },
      paymentMethod: "pix",
    },
  });

  // The area is found from the postcode, outside the form, and copied in here.
  const areaId = cart.neighborhood?.id ?? "";
  useEffect(() => {
    setValue("neighborhoodId", areaId, { shouldValidate: submitCount > 0 });
  }, [areaId, setValue, submitCount]);

  const isFull = useSlotIsFull();
  const chosenDay = useWatch({ control, name: "delivery" }).date;

  const errorCount = Object.keys(errors).length;
  const pickup = pickupIds.includes(useWatch({ control, name: "neighborhoodId" }));

  const submit = handleSubmit((values) => {
    const neighborhood = delivery.neighborhoods.find((item) => item.id === values.neighborhoodId);
    const slot = delivery.slots.find((item) => item.id === values.delivery.slotId);
    if (!neighborhood || !slot || !values.delivery.date) return;
    if (isFull(values.delivery.date, slot.window)) {
      toast("Esse horário esgotou neste dia. Escolha outro horário ou outro dia.");
      return;
    }

    onPlacing();
    const order = placeOrder({
      storeId,
      buyerName: values.buyerName,
      buyerPhone: values.buyerPhone,
      recipientName: values.recipientName,
      recipientPhone: values.recipientPhone,
      address: neighborhood.pickup
        ? undefined
        : [
            values.street.trim().replace(/,$/, ""),
            values.complement,
            // The district the postcode gave, when the customer did not write it.
            place && !placeKey(values.street).includes(placeKey(place.district))
              ? place.district
              : "",
          ]
            .filter(Boolean)
            .join(", "),
      neighborhood: neighborhood.name,
      deliveryDate: values.delivery.date,
      deliveryWindow: slot.window,
      items: cart.lines.map((line) => ({
        productId: line.product.id,
        name: line.product.name,
        variant: line.variant,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
      })),
      total: cart.totals.total,
      deliveryFee: cart.totals.deliveryFee,
      discount: cart.totals.discount,
      cardMessage: values.card.text.trim() || undefined,
      anonymous: values.card.anonymous,
      paymentMethod: values.paymentMethod,
      // The card is "approved" on the spot; Pix waits for the simulated payment.
      paid: values.paymentMethod === "card",
      fulfillment: neighborhood.pickup ? "pickup" : "delivery",
      source: "storefront",
    });
    clearCart(storeId);
    router.push(routes.order(slug, order.id));
  });

  return (
    <form noValidate onSubmit={submit} className="grid items-start gap-8 lg:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-10 lg:col-span-2">
        {submitCount > 0 && errorCount > 0 ? (
          <Alert
            tone="danger"
            title={`Falta corrigir ${errorCount} ${errorCount === 1 ? "campo" : "campos"}`}
          >
            Os campos com problema estão marcados em vermelho.
          </Alert>
        ) : null}

        <Step number={1} title="Seus dados">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Seu nome" error={errors.buyerName?.message}>
              {(field) => (
                <Input
                  placeholder="Seu nome completo"
                  {...field}
                  autoComplete="name"
                  {...register("buyerName")}
                />
              )}
            </Field>
            <Field
              label="Seu WhatsApp"
              hint="Para avisar sobre o pedido."
              error={errors.buyerPhone?.message}
            >
              {(field) => (
                <Input
                  placeholder="(11) 91234-5678"
                  {...field}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  {...register("buyerPhone")}
                />
              )}
            </Field>
          </div>
        </Step>

        <Step number={2} title="Quem vai receber">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome de quem recebe" error={errors.recipientName?.message}>
              {(field) => (
                <Input
                  placeholder="Nome de quem vai receber"
                  {...field}
                  autoComplete="off"
                  {...register("recipientName")}
                />
              )}
            </Field>
            <Field
              label="Telefone de quem recebe"
              hint="Só usamos se o entregador não encontrar o endereço."
              error={errors.recipientPhone?.message}
            >
              {(field) => (
                <Input
                  placeholder="(11) 91234-5678"
                  {...field}
                  type="tel"
                  inputMode="tel"
                  autoComplete="off"
                  {...register("recipientPhone")}
                />
              )}
            </Field>
            <div className="sm:col-span-2">
              <DeliveryLocator
                error={errors.neighborhoodId?.message}
                onFound={(place) => {
                  if (place.street && getValues("street").trim() === "") {
                    setValue("street", `${place.street}, `);
                  }
                }}
              />
            </div>
            {pickup ? null : (
              <>
                <Field label="Rua e número" error={errors.street?.message}>
                  {(field) => (
                    <Input
                      placeholder="Rua e número"
                      {...field}
                      autoComplete="off"
                      {...register("street")}
                    />
                  )}
                </Field>
                <Field label="Complemento" optional>
                  {(field) => (
                    <Input
                      placeholder="Apto, bloco, portaria"
                      {...field}
                      autoComplete="off"
                      {...register("complement")}
                    />
                  )}
                </Field>
              </>
            )}
          </div>
        </Step>

        <Step number={3} title="Quando entregar">
          <Controller
            control={control}
            name="delivery"
            render={({ field }) => (
              <DeliverySlotPicker
                days={days}
                slots={delivery.slots.map((slot) => ({
                  ...slot,
                  available: slot.available && !isFull(chosenDay, slot.window),
                }))}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          {errors.delivery ? (
            <p role="alert" className="text-body-sm text-danger">
              {errors.delivery.message}
            </p>
          ) : null}
        </Step>

        <Step number={4} title="Cartão">
          <Controller
            control={control}
            name="card"
            render={({ field }) => (
              <CardMessageField
                value={field.value}
                onChange={field.onChange}
                suggestions={data.content.cardSuggestions.map((item) => item.text)}
              />
            )}
          />
        </Step>

        <Step number={5} title="Pagamento">
          <Controller
            control={control}
            name="paymentMethod"
            render={({ field }) => (
              <RadioGroup.Root
                aria-label="Forma de pagamento"
                value={field.value}
                onValueChange={field.onChange}
                className="grid gap-2 sm:grid-cols-2"
              >
                {paymentOptions.map(({ id, label, detail, icon: Icon }) => (
                  <RadioGroup.Item
                    key={id}
                    value={id}
                    className="flex items-center gap-3 rounded-md border border-border-strong bg-surface px-4 py-3 text-left focus-ring transition-colors duration-fast hover:bg-surface-sunken data-[state=checked]:border-brand data-[state=checked]:bg-brand-subtle"
                  >
                    <Icon className="size-5 shrink-0" aria-hidden />
                    <span className="flex flex-col">
                      <span className="font-semibold">{label}</span>
                      <span className="text-body-sm text-text-muted">{detail}</span>
                    </span>
                  </RadioGroup.Item>
                ))}
              </RadioGroup.Root>
            )}
          />
          <Alert tone="info" title="Pagamento simulado">
            Esta é uma loja de demonstração. Nenhum valor é cobrado e nenhum dado de cartão é
            pedido.
          </Alert>
        </Step>
      </div>

      <div className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-24">
        <OrderSummary
          lines={cart.lines}
          totals={cart.totals}
          feeKnown={cart.neighborhood !== null}
          couponCode={cart.coupon?.code}
        >
          <Button type="submit" size="lg" disabled={placing}>
            <Lock aria-hidden />
            {placing ? "Enviando pedido" : `Fazer pedido · ${formatPrice(cart.totals.total)}`}
          </Button>
        </OrderSummary>
      </div>
    </form>
  );
}
