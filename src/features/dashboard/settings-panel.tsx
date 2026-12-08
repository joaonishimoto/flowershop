"use client";

import { RadioGroup } from "radix-ui";

import type { Store } from "@/data/schemas/store";
import { toast } from "@/design-system/components/toast";

import {
  defaultOrderCardStyle,
  orderCardStyles,
  useDashboardStore,
  type OrderCardStyle,
} from "./dashboard-store";
import { OrderCardFace, orderCardClassName, type CardFace } from "./order-card";

const styleInfo: Record<OrderCardStyle, { name: string; text: string }> = {
  tag: {
    name: "Etiqueta",
    text: "Como a etiqueta do buquê: prazo em cima e o próximo passo no canhoto, numa seta verde.",
  },
  petal: {
    name: "Pétala",
    text: "Prazo em destaque nas cores da marca e a mesma seta verde para avançar.",
  },
};

/** One late order and one for today, so each style shows how it treats urgency. */
const samples: CardFace[] = [
  {
    when: "Atrasado há 2 h",
    urgency: "late",
    title: "Peônias da Estação",
    extra: 0,
    pickup: false,
    who: "Sofia · Pinheiros",
    price: "R$ 347,00",
    unpaid: false,
    hasCardMessage: true,
    action: "Começar a produção",
    actionShort: "Iniciar",
  },
  {
    when: "Hoje 13h às 18h",
    urgency: "today",
    title: "2× Buquê Primavera",
    extra: 1,
    pickup: false,
    who: "Beatriz · Vila Madalena",
    price: "R$ 512,00",
    unpaid: true,
    hasCardMessage: false,
    action: "Começar a produção",
    actionShort: "Iniciar",
  },
];

/** How the shop likes to see its own panel. */
export function PanelForm({ store }: { store: Store }) {
  const current =
    useDashboardStore((state) => state.orderCardStyles[store.id]) ?? defaultOrderCardStyle;
  const setStyle = useDashboardStore((state) => state.setOrderCardStyle);

  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 id="estilo-card" className="font-semibold">
          Card de pedido
        </h2>
        <p className="text-body-sm text-text-muted">
          O visual dos pedidos no quadro de Pedidos. Muda só a aparência, as informações são as
          mesmas.
        </p>
      </div>
      <RadioGroup.Root
        aria-labelledby="estilo-card"
        value={current}
        onValueChange={(next) => {
          const style = orderCardStyles.find((id) => id === next);
          if (!style) return;
          setStyle(store.id, style);
          toast(`Card de pedido: ${styleInfo[style].name}`);
        }}
        className="grid gap-3 sm:grid-cols-2"
      >
        {orderCardStyles.map((style) => (
          <RadioGroup.Item
            key={style}
            value={style}
            className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface text-left focus-ring transition-colors duration-fast hover:border-border-strong data-[state=checked]:border-brand data-[state=checked]:ring-2 data-[state=checked]:ring-brand"
          >
            {/* The preview is a picture of the card: its buttons do nothing here. */}
            <span
              className="pointer-events-none flex flex-col gap-2 border-b border-border bg-surface-sunken p-4"
              aria-hidden
              inert
            >
              {samples.map((face) => (
                <span key={face.title} className={orderCardClassName(style)}>
                  <OrderCardFace style={style} face={face} />
                </span>
              ))}
            </span>
            <span className="flex flex-col gap-0.5 p-3">
              <span className="flex items-center justify-between gap-2 font-semibold">
                {styleInfo[style].name}
                <span className="hidden shrink-0 rounded-full bg-brand px-2 py-0.5 text-caption text-on-brand group-data-[state=checked]:block">
                  Em uso
                </span>
              </span>
              <span className="text-body-sm text-text-muted">{styleInfo[style].text}</span>
            </span>
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </section>
  );
}
