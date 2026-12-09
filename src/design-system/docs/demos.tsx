"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Ban,
  Copy,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  TriangleAlert,
  Truck,
} from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { OrderCardFace, orderCardClassName, type CardFace } from "@/features/dashboard/order-card";
import type { DeliveryDay, DeliverySlot } from "@/data/schemas/order";
import { Alert } from "@/design-system/components/alert";
import { Badge } from "@/design-system/components/badge";
import { ChoiceCards } from "@/design-system/components/choice-cards";
import { Kbd } from "@/design-system/components/kbd";
import { MoneyInput } from "@/design-system/components/money-input";
import { StepHeading } from "@/design-system/components/step-heading";
import { SwitchField } from "@/design-system/components/switch";
import { Button } from "@/design-system/components/button";
import {
  BarList,
  ColumnChart,
  SegmentBar,
  SliceLegend,
  StatTile,
} from "@/design-system/components/chart";
import { Checkbox } from "@/design-system/components/checkbox";
import { Chip } from "@/design-system/components/chip";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  PanelContent,
  SheetContent,
} from "@/design-system/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import { Field } from "@/design-system/components/field";
import { FormSection } from "@/design-system/components/form-section";
import { Input } from "@/design-system/components/input";
import { InsightCard } from "@/design-system/components/insight-card";
import { ItemPhoto } from "@/design-system/components/item-photo";
import { Select } from "@/design-system/components/select";
import { Switch } from "@/design-system/components/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/components/tabs";
import { CatalogCard, CatalogGrid, NewCard } from "@/features/dashboard/catalog-card";
import { OrderTimeline } from "@/features/orders/order-timeline";
import { CardMessageField, type CardMessage } from "@/features/storefront/card-message-field";
import {
  DeliverySlotPicker,
  type DeliveryChoice,
} from "@/features/storefront/delivery-slot-picker";
import { FlowerArt } from "@/features/storefront/flower-art";
import { FLIGHT_PHOTO, flyToCart, useFlightsInAir } from "@/features/storefront/fly-to-cart";
import { formatPrice } from "@/lib/format";

const recipientSchema = z.object({
  name: z.string().trim().min(3, "Informe o nome de quem vai receber"),
  phone: z
    .string()
    .trim()
    .regex(/^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/, "Informe um telefone com DDD, como (11) 98888-7777"),
  neighborhood: z.string().min(1, "Escolha o bairro"),
});
type Recipient = z.infer<typeof recipientSchema>;

/** The form pattern of the app: React Hook Form validated by a Zod schema. */
export function FormDemo() {
  const [saved, setSaved] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Recipient>({
    resolver: zodResolver(recipientSchema),
    defaultValues: { name: "", phone: "", neighborhood: "" },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => setSaved(data.name))}
      className="flex max-w-prose flex-col gap-4"
    >
      <Field label="Quem vai receber" error={errors.name?.message}>
        {(control) => (
          <Input placeholder="Maria Souza" {...control} autoComplete="off" {...register("name")} />
        )}
      </Field>
      <Field
        label="Telefone"
        hint="Só usamos se o entregador não encontrar o endereço."
        error={errors.phone?.message}
      >
        {(control) => (
          <Input
            placeholder="(11) 91234-5678"
            {...control}
            type="tel"
            inputMode="tel"
            {...register("phone")}
          />
        )}
      </Field>
      <Field label="Bairro" error={errors.neighborhood?.message}>
        {(control) => (
          <Select {...control} {...register("neighborhood")}>
            <option value="">Selecione</option>
            <option value="moema">Moema</option>
            <option value="pinheiros">Pinheiros</option>
            <option value="vila-mariana">Vila Mariana</option>
          </Select>
        )}
      </Field>
      <Checkbox label="Salvar este endereço" description="Para os próximos pedidos." />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Salvar destinatário</Button>
        <span className="text-body-sm text-text-muted">Envie vazio para ver os erros.</span>
      </div>
      {saved ? <Alert tone="success" title={`Destinatário salvo: ${saved}`} /> : null}
    </form>
  );
}

export function OverlaysDemo() {
  return (
    <div className="flex flex-wrap gap-3">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="secondary">Abrir modal</Button>
        </DialogTrigger>
        <DialogContent
          title="Cancelar o pedido Nº 1042?"
          description="O cliente é avisado e o valor é devolvido. Esta ação não pode ser desfeita."
          icon={<Ban />}
          tone="danger"
          footerNote="Não dá para desfazer."
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary">Manter pedido</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="danger">Cancelar pedido</Button>
              </DialogClose>
            </>
          }
        />
      </Dialog>

      <Dialog>
        <DialogTrigger asChild>
          <Button variant="secondary">Abrir modal grande</Button>
        </DialogTrigger>
        <DialogContent
          size="lg"
          title="Editar produto"
          description="Modal grande para um formulário inteiro, como o de produto: a foto fica em pé, no formato 4:5 do card, ao lado dos campos. O corpo rola e o rodapé fica fixo."
          footer={
            <DialogClose asChild>
              <Button>Salvar</Button>
            </DialogClose>
          }
        >
          <div className="grid gap-6 md:grid-cols-[var(--c-product-form-photo-width)_minmax(0,1fr)]">
            <ItemPhoto
              image={photo("rose", "Buquê de rosas")}
              sizes="240px"
              className="w-(--c-product-form-photo-width-sm) rounded-lg md:w-full"
            />
            <p className="text-text-muted">
              Use a gaveta para ler detalhes, como um pedido. Quando o conteúdo é uma foto em pé e
              um formulário, o modal grande aproveita a largura e não corta a foto.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger asChild>
          <Button variant="secondary">Abrir gaveta</Button>
        </DialogTrigger>
        <SheetContent
          title="Pedido Nº 1042"
          description="Ana Martins · Moema · hoje, 13h às 18h"
          footer={
            <DialogClose asChild>
              <Button>Marcar como pronto</Button>
            </DialogClose>
          }
        >
          <OrderTimeline status="in_production" times={{ new: "09:12", in_production: "10:40" }} />
        </SheetContent>
      </Dialog>

      <Dialog>
        <DialogTrigger asChild>
          <Button variant="secondary">Abrir painel</Button>
        </DialogTrigger>
        <PanelContent title="Buquê Primavera">
          <div className="flex flex-col gap-3 p-6 pr-16">
            <h3 className="font-heading text-title">Buquê Primavera</h3>
            <p className="text-text-muted">
              Painel para conteúdo rico, como um produto com tamanhos e extras. No celular sobe da
              borda de baixo; em telas maiores fica no centro.
            </p>
            <DialogClose asChild>
              <Button className="self-start">Entendi</Button>
            </DialogClose>
          </div>
        </PanelContent>
      </Dialog>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" aria-label="Mais ações">
            <MoreHorizontal aria-hidden />
            Menu
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem>
            <Pencil aria-hidden />
            Editar
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Copy aria-hidden />
            Duplicar
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger">
            <Trash2 aria-hidden />
            Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function TabsDemo() {
  return (
    <Tabs defaultValue="today">
      <TabsList aria-label="Período">
        <TabsTrigger value="today">Hoje</TabsTrigger>
        <TabsTrigger value="week">Esta semana</TabsTrigger>
        <TabsTrigger value="month">Este mês</TabsTrigger>
      </TabsList>
      <TabsContent value="today">12 pedidos, 3 em produção.</TabsContent>
      <TabsContent value="week">64 pedidos, ticket médio de R$ 172,00.</TabsContent>
      <TabsContent value="month">248 pedidos, 31 clientes novos.</TabsContent>
    </Tabs>
  );
}

type SlotPickerDemoProps = { days: readonly DeliveryDay[]; slots: readonly DeliverySlot[] };

export function DeliverySlotPickerDemo({ days, slots }: SlotPickerDemoProps) {
  const [choice, setChoice] = useState<DeliveryChoice>({
    date: days[1]?.date ?? null,
    slotId: null,
  });
  return <DeliverySlotPicker days={days} slots={slots} value={choice} onChange={setChoice} />;
}

export function CardMessageDemo() {
  const [message, setMessage] = useState<CardMessage>({ text: "", anonymous: false });
  return <CardMessageField value={message} onChange={setMessage} />;
}

const chipOptions = ["Aniversário", "Amor", "Para mãe", "Amizade"];

export function ChipsDemo() {
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <div role="group" aria-label="Filtrar por ocasião" className="flex flex-wrap gap-2">
      <Chip pressed={false} tone="accent">
        Me ajude a escolher
      </Chip>
      <Chip pressed={chosen === null} onClick={() => setChosen(null)}>
        Todas as ocasiões
      </Chip>
      {chipOptions.map((option) => (
        <Chip key={option} pressed={chosen === option} onClick={() => setChosen(option)}>
          {option}
        </Chip>
      ))}
    </div>
  );
}

const occasionOptions = ["Aniversário", "Amor", "Para mãe", "Desculpas", "Condolências"];

/** Many chips on at once, with the plus and check that keep each chip's width. */
export function MultiChipsDemo() {
  const [chosen, setChosen] = useState<string[]>(["Amor"]);
  return (
    <div role="group" aria-label="Ocasiões" className="flex flex-wrap gap-2">
      {occasionOptions.map((option) => {
        const on = chosen.includes(option);
        return (
          <Chip
            key={option}
            pressed={on}
            check
            onClick={() =>
              setChosen(on ? chosen.filter((item) => item !== option) : [...chosen, option])
            }
          >
            {option}
          </Chip>
        );
      })}
      <Chip pressed={false} check disabled>
        Indisponível
      </Chip>
    </div>
  );
}

export function SideTabsDemo() {
  return (
    <Tabs
      defaultValue="loja"
      orientation="vertical"
      className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10"
    >
      <TabsList variant="side" aria-label="Seções">
        <TabsTrigger value="loja" variant="side">
          <Store aria-hidden />
          Loja
        </TabsTrigger>
        <TabsTrigger value="entrega" variant="side">
          <Truck aria-hidden />
          Entrega
        </TabsTrigger>
        <TabsTrigger value="marca" variant="side">
          <Palette aria-hidden />
          Marca
        </TabsTrigger>
      </TabsList>
      <TabsContent value="loja" className="pt-0">
        Nome, endereço e contato da floricultura.
      </TabsContent>
      <TabsContent value="entrega" className="pt-0">
        Regiões, taxas, horários e datas especiais.
      </TabsContent>
      <TabsContent value="marca" className="pt-0">
        Cores, fonte e cantos da vitrine.
      </TabsContent>
    </Tabs>
  );
}

export function FormSectionDemo() {
  return (
    <div className="flex flex-col divide-y divide-border">
      <FormSection title="Identidade" description="Como a loja aparece na vitrine.">
        <Field label="Nome da loja">
          {(field) => <Input {...field} placeholder="Ex.: Ateliê das Flores" />}
        </Field>
      </FormSection>
      <FormSection title="Endereço" description="De onde saem as entregas.">
        <Field label="CEP" hint="Rua, bairro e cidade se preenchem sozinhos.">
          {(field) => <Input {...field} inputMode="numeric" placeholder="00000-000" />}
        </Field>
      </FormSection>
    </div>
  );
}

const photo = (name: string, alt: string) => ({ src: `/photos/produto-${name}.webp`, alt });

/** The panel's catalogue card in each state, with the filters that sit above the grid. */
export function CatalogCardsDemo() {
  const [show, setShow] = useState("all");
  const [onSale, setOnSale] = useState(true);
  const menu = (
    <DropdownMenuItem>
      <Pencil aria-hidden />
      Editar
    </DropdownMenuItem>
  );
  const base = { menu, menuLabel: "Mais ações", onOpen: () => {}, openLabel: "Editar" };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Mostrar">
        {[
          { value: "all", label: "Todos", count: 12 },
          { value: "onSale", label: "À venda", count: 11, dot: "bg-brand" },
          { value: "soldOut", label: "Esgotados", count: 1, dot: "bg-accent-solid" },
        ].map((filter) => (
          <Chip
            key={filter.value}
            pressed={show === filter.value}
            onClick={() => setShow(filter.value)}
            className="group gap-2"
          >
            {filter.dot ? (
              <span
                className={`size-2 rounded-full group-aria-pressed:bg-on-brand ${filter.dot}`}
                aria-hidden
              />
            ) : null}
            {filter.label}
            <span className="tabular-nums opacity-70">{filter.count}</span>
          </Chip>
        ))}
      </div>
      <CatalogGrid>
        <CatalogCard
          {...base}
          name="Buquê Primavera"
          image={photo("rose", "Buquê de rosas")}
          price={formatPrice(18900)}
          meta="Buquês · 3 tamanhos"
          status={onSale ? undefined : { tone: "off", label: "Esgotado" }}
          control={<Switch label="À venda" checked={onSale} onCheckedChange={setOnSale} />}
        />
        <CatalogCard
          {...base}
          name="Centro de Mesa Outonal"
          image={photo("tropical", "Arranjo tropical")}
          price={formatPrice(19900)}
          meta="Arranjos"
          status={{ tone: "off", label: "Volta amanhã" }}
          control={<Switch label="À venda" checked={false} />}
        />
        <CatalogCard
          {...base}
          name="Mini Jardim"
          price={formatPrice(11900)}
          meta="Plantas"
          warning={
            <p className="flex items-center gap-1 text-caption font-semibold text-warning">
              <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
              Sem foto
            </p>
          }
          control={<Switch label="À venda" checked />}
        />
        <CatalogCard
          {...base}
          name="Caixa de bombons"
          image={photo("chocolates", "Caixa de bombons")}
          price={formatPrice(4500)}
          meta="Caixa com 12"
        />
        <NewCard label="Novo produto" onClick={() => {}} />
      </CatalogGrid>
    </div>
  );
}

/** The board's order card, as a florist's tag. */
export function OrderCardDemo() {
  const faces: CardFace[] = [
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
  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-2 rounded-lg bg-(--c-kanban-tint-new) p-3">
        {faces.map((face) => (
          <div key={face.title} className={orderCardClassName}>
            <OrderCardFace face={face} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** The photo flying to the cart, as in the storefront, with a cart of its own. */
export function CartFlightDemo() {
  const cart = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);
  const inAir = useFlightsInAir();
  const [shown, setShown] = useState(count);
  if (inAir === 0 && shown !== count) setShown(count);

  return (
    <div className="flex items-end justify-between gap-6 rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center gap-4">
        <span
          {...{ [FLIGHT_PHOTO]: "" }}
          className="relative block aspect-4/5 w-24 overflow-hidden rounded-md bg-surface-sunken"
        >
          <FlowerArt seed="demo-voo" />
        </span>
        <Button
          size="sm"
          onClick={(event) => {
            flyToCart(event.currentTarget, cart.current);
            setCount((value) => value + 1);
          }}
        >
          <Plus aria-hidden />
          Adicionar à cesta
        </Button>
      </div>
      <span
        ref={cart}
        className="relative inline-flex size-11 items-center justify-center self-start rounded-full bg-brand text-on-brand"
      >
        <ShoppingBag className="size-5" aria-hidden />
        <span className="sr-only">Cesta, {count} itens</span>
        {shown > 0 ? (
          <span
            key={shown}
            aria-hidden
            className="absolute -top-1 -right-1 flex h-5 min-w-5 animate-pop items-center justify-center rounded-full bg-accent-solid px-1 text-caption font-bold text-on-accent-solid ring-2 ring-bg"
          >
            {shown}
          </span>
        ) : null}
      </span>
    </div>
  );
}

/** Parts of the long drawers (new order, customer, product): steps, choices, settings and keys. */
export function DrawerPartsDemo() {
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [slot, setSlot] = useState("morning");
  const [onSale, setOnSale] = useState(true);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <StepHeading step={1} title="O que vai levar" done />
        <StepHeading step={2} title="Para quem" aside={<Kbd className="text-text-muted">/</Kbd>} />
      </div>
      <ChoiceCards
        label="Entrega ou retirada"
        value={fulfillment}
        onChange={setFulfillment}
        options={[
          { value: "pickup", label: "Retira na loja", description: "Sem taxa", icon: <Store /> },
          { value: "delivery", label: "Entrega", description: "Taxa pela região", icon: <Truck /> },
        ]}
      />
      <ChoiceCards
        label="Horário"
        layout="pills"
        value={slot}
        onChange={setSlot}
        options={[
          { value: "morning", label: "8h às 12h", description: "2/6" },
          { value: "afternoon", label: "13h às 18h", description: "6/6", warn: true },
        ]}
      />
      <SwitchField
        icon={<Store />}
        label="À venda na vitrine"
        description="Desligue quando acabar. O produto aparece como esgotado."
        checked={onSale}
        onCheckedChange={setOnSale}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Badge tone="accentSoft">Cliente da casa</Badge>
        <Button>
          Criar pedido
          <Kbd>⌘ ↵</Kbd>
        </Button>
      </div>
    </div>
  );
}

/** The money modal: icon and strip in the brand tone, the amount typed big. */
export function MoneyDialogDemo() {
  const [amount, setAmount] = useState("");
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Abrir modal de valor</Button>
      </DialogTrigger>
      <DialogContent
        title="Venda no balcão"
        description="Dinheiro que entrou no caixa."
        icon={<ArrowDownLeft />}
        footerNote={
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd> registra
          </span>
        }
        footer={
          <DialogClose asChild>
            <Button>Registrar</Button>
          </DialogClose>
        }
      >
        <MoneyInput
          aria-label="Valor"
          placeholder="0,00"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </DialogContent>
    </Dialog>
  );
}

const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Money in and money out, as the register lists them. */
export function MoneyRowsDemo() {
  const rows = [
    { label: "Pedido Nº 1042", meta: "10:12 · Pix · automático", amount: 18900, incoming: true },
    { label: "Compra de flores", meta: "11:30 · Dinheiro", amount: 6000, incoming: false },
  ];
  return (
    <ul className="max-w-prose divide-y divide-border rounded-lg border border-border bg-surface text-body-sm">
      {rows.map((row) => {
        const Icon = row.incoming ? ArrowDownLeft : ArrowUpRight;
        return (
          <li key={row.label} className="flex items-center gap-3 px-3 py-2">
            <span
              className={
                row.incoming
                  ? "flex size-(--c-money-mark-size) items-center justify-center rounded-full bg-money-in-subtle text-money-in"
                  : "flex size-(--c-money-mark-size) items-center justify-center rounded-full bg-money-out-subtle text-money-out"
              }
            >
              <Icon className="size-4" aria-hidden />
            </span>
            <span className="flex flex-1 flex-col">
              {row.label}
              <span className="text-caption text-text-muted">{row.meta}</span>
            </span>
            <span className="font-semibold tabular-nums">
              {row.incoming ? "+ " : "− "}
              {brl(row.amount)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function StatTilesDemo() {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatTile
        label="Recebido"
        value={brl(412000)}
        current={412000}
        previous={351000}
        mark="money-in"
      />
      <StatTile
        label="Saídas"
        value={brl(86000)}
        current={86000}
        previous={99000}
        goodWhen="down"
        mark="money-out"
      />
      <StatTile label="Ticket médio" value={brl(16400)} current={16400} previous={17100} />
      <StatTile label="A receber" value={brl(31800)} hint="2 pedidos em aberto" />
    </dl>
  );
}

const week = [
  ["seg", 52000, 12000],
  ["ter", 61000, 0],
  ["qua", 38000, 9000],
  ["qui", 74000, 22000],
  ["sex", 98000, 15000],
  ["sáb", 121000, 28000],
  ["dom", 45000, 0],
] as const;

export function ColumnChartDemo() {
  return (
    <ColumnChart
      label="Entradas e saídas da semana"
      series={[
        { key: "in", label: "Entradas", color: "money-in" },
        { key: "out", label: "Saídas", color: "money-out" },
      ]}
      rows={week.map(([day, income, spent]) => ({
        key: day,
        label: day,
        values: { in: income, out: spent },
      }))}
      format={brl}
      formatTick={(cents) => String(cents / 100)}
    />
  );
}

const methods = [
  { key: "pix", label: "Pix", value: 251000, color: "chart-1" },
  { key: "card", label: "Cartão", value: 128000, color: "chart-2" },
  { key: "cash", label: "Dinheiro", value: 33000, color: "chart-3" },
] as const;

export function SegmentBarDemo() {
  return (
    <div className="flex max-w-prose flex-col gap-4">
      <SegmentBar label="Recebido por forma de pagamento" slices={methods} format={brl} />
      <SliceLegend slices={methods} format={brl} />
      <SegmentBar label="O mesmo, fino" slices={methods} format={brl} thin />
    </div>
  );
}

export function InsightCardDemo() {
  return (
    <div className="grid max-w-content gap-3 sm:grid-cols-2">
      <InsightCard
        title="Pedidos por dia da semana"
        insight="Sexta e sábado somam 35% dos pedidos."
      >
        <BarList
          label="Pedidos por dia"
          color="chart-2"
          format={(value) => `${value} pedidos`}
          rows={[
            { label: "Sexta", value: 42 },
            { label: "Sábado", value: 37 },
            { label: "Quinta", value: 25 },
          ]}
          empty="Nenhum pedido."
        />
      </InsightCard>
      <InsightCard title="Entregadores" insight="Carlos fez 55% das entregas.">
        <BarList
          label="Entregas por entregador"
          color="chart-1"
          format={(value) => `${value} entregas`}
          rows={[
            { label: "Carlos", value: 79 },
            { label: "Renata", value: 35 },
          ]}
          empty="Nenhuma entrega."
        />
      </InsightCard>
    </div>
  );
}

export function BarListDemo() {
  return (
    <div className="grid max-w-content gap-6 sm:grid-cols-2">
      <BarList
        label="Mais vendidos"
        color="money-in"
        format={brl}
        rows={[
          { label: "Buquê de rosas", value: 129000, detail: "8 vendidos" },
          { label: "Orquídea branca", value: 87000, detail: "5 vendidos" },
          { label: "Caixa de bombons", value: 24000, detail: "6 vendidos" },
        ]}
        empty="Nenhuma venda no período."
      />
      <BarList
        label="Para onde foi o dinheiro"
        color="money-out"
        format={brl}
        rows={[
          { label: "Compra de flores", value: 52000, detail: "3 vezes" },
          { label: "Entregador", value: 21000, detail: "6 vezes" },
        ]}
        empty="Nenhuma saída no período."
      />
    </div>
  );
}
