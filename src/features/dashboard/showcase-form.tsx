"use client";

import { ArrowDown, ArrowUp, Check, ImagePlus, LayoutGrid, Search, X } from "lucide-react";
import { useRef, useState } from "react";

import type { Product } from "@/data/schemas/product";
import type {
  Showcase,
  ShowcaseSchedule,
  ShowcaseScope,
  ShowcaseSelection,
} from "@/data/schemas/showcase";
import { Button } from "@/design-system/components/button";
import { Dialog, DialogContent } from "@/design-system/components/dialog";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { ItemPhoto } from "@/design-system/components/item-photo";
import { Segmented } from "@/design-system/components/segmented";
import { ShowcaseCover } from "@/features/storefront/showcase-cover";
import { cn } from "@/lib/cn";
import { formatCount, formatPrice } from "@/lib/format";
import { BANNER_SIDE, readPhoto } from "@/lib/read-photo";

/** What the window edits: the everyday showcase, or a themed one (new when not saved yet). */
export type ShowcaseTarget =
  | { kind: "main"; selection: ShowcaseSelection }
  | { kind: "themed"; showcase: Showcase; isNew: boolean };

const scopeOptions = [
  { value: "all", label: "Todos os produtos" },
  { value: "picked", label: "Só os escolhidos" },
] as const satisfies readonly { value: ShowcaseScope; label: string }[];

const scheduleOptions = [
  { value: "dates", label: "Agendada" },
  { value: "on", label: "Ligada" },
  { value: "off", label: "Desligada" },
] as const satisfies readonly { value: ShowcaseSchedule; label: string }[];

const scheduleHint: Record<ShowcaseSchedule, string> = {
  dates: "Entra no ar no primeiro dia e sai sozinha depois do último.",
  on: "Fica no ar até você desligar.",
  off: "Fica guardada, sem aparecer na loja.",
};

/** A titled block of the form, divided from the next by a line. */
function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-border pt-5 first:border-t-0 first:pt-0">
      <h3 className="text-body-sm font-semibold text-text-muted">{title}</h3>
      {children}
    </section>
  );
}

function PickedList({
  picked,
  onMove,
  onRemove,
}: {
  picked: Product[];
  onMove: (index: number, step: -1 | 1) => void;
  onRemove: (product: Product) => void;
}) {
  return (
    <ol className="divide-y divide-border rounded-lg border border-border bg-surface">
      {picked.map((product, index) => (
        <li key={product.id} className="flex items-center gap-3 px-3 py-2">
          <span className="w-5 shrink-0 text-right text-caption text-text-muted tabular-nums">
            {index + 1}
          </span>
          <ItemPhoto image={product.image} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-body-sm font-semibold">{product.name}</p>
            <p className="text-caption text-text-muted">{formatPrice(product.price)}</p>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <Button
              variant="ghost"
              size="sm"
              className="w-(--c-control-height-sm) px-0"
              aria-label={`Subir ${product.name}`}
              disabled={index === 0}
              onClick={() => onMove(index, -1)}
            >
              <ArrowUp aria-hidden />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-(--c-control-height-sm) px-0"
              aria-label={`Descer ${product.name}`}
              disabled={index === picked.length - 1}
              onClick={() => onMove(index, 1)}
            >
              <ArrowDown aria-hidden />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-(--c-control-height-sm) px-0"
              aria-label={`Tirar ${product.name} da vitrine`}
              onClick={() => onRemove(product)}
            >
              <X aria-hidden />
            </Button>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Every product with a box to tick, searchable, to put in or take out of the showcase. */
function ProductPicker({
  products,
  chosen,
  onToggle,
}: {
  products: Product[];
  chosen: string[];
  onToggle: (product: Product) => void;
}) {
  const [query, setQuery] = useState("");
  const found = products.filter((product) =>
    product.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
          aria-hidden
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar produto pelo nome"
          aria-label="Buscar produto para a vitrine"
          className="pl-9"
        />
      </div>
      <ul
        aria-label="Produtos da loja"
        className="max-h-(--c-showcase-picker-height) divide-y divide-border overflow-y-auto rounded-lg border border-border bg-surface"
      >
        {found.length === 0 ? (
          <li className="px-3 py-6 text-center text-body-sm text-text-muted">
            Nenhum produto com esse nome.
          </li>
        ) : null}
        {found.map((product) => {
          const on = chosen.includes(product.id);
          return (
            <li key={product.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onToggle(product)}
                className="flex w-full items-center gap-3 px-3 py-2 text-left focus-ring transition-colors duration-fast hover:bg-surface-sunken"
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-sm border",
                    on ? "border-brand bg-brand text-on-brand" : "border-border-strong bg-surface",
                  )}
                >
                  {on ? <Check className="size-3.5" /> : null}
                </span>
                <ItemPhoto image={product.image} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body-sm font-semibold">{product.name}</span>
                  <span className="block text-caption text-text-muted">
                    {formatPrice(product.price)}
                    {product.available ? "" : " · fora de venda"}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type FormProps = {
  target: ShowcaseTarget;
  products: Product[];
  onSave: (target: ShowcaseTarget) => void;
  onDone: () => void;
};

function Form({ target, products, onSave, onDone }: FormProps) {
  const themed = target.kind === "themed" ? target.showcase : null;
  const start = target.kind === "themed" ? target.showcase : target.selection;
  const [scope, setScope] = useState<ShowcaseScope>(start.scope);
  const [productIds, setProductIds] = useState(start.productIds);
  const [name, setName] = useState(themed?.name ?? "");
  const [text, setText] = useState(themed?.text ?? "");
  const [cover, setCover] = useState(themed?.cover);
  const [schedule, setSchedule] = useState<ShowcaseSchedule>(themed?.schedule ?? "dates");
  const [startsOn, setStartsOn] = useState(themed?.startsOn ?? "");
  const [endsOn, setEndsOn] = useState(themed?.endsOn ?? "");
  const [photoError, setPhotoError] = useState(false);
  const [tried, setTried] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const byId = new Map(products.map((product) => [product.id, product]));
  const picked = productIds.flatMap((id) => byId.get(id) ?? []);

  const nameError = themed && name.trim().length < 2 ? "Dê um nome à vitrine" : undefined;
  const productsError =
    scope === "picked" && picked.length === 0 ? "Escolha pelo menos um produto" : undefined;
  const startError =
    themed && schedule === "dates" && !startsOn ? "Diga o dia em que ela entra no ar" : undefined;
  const endError =
    themed && schedule === "dates" && endsOn && startsOn && endsOn < startsOn
      ? "O fim vem depois do começo"
      : undefined;

  const toggle = (product: Product) =>
    setProductIds((ids) =>
      ids.includes(product.id) ? ids.filter((id) => id !== product.id) : [...ids, product.id],
    );
  const move = (index: number, step: -1 | 1) =>
    setProductIds(() => {
      const next = picked.map((product) => product.id);
      [next[index], next[index + step]] = [next[index + step], next[index]];
      return next;
    });

  const save = () => {
    setTried(true);
    if (nameError || productsError || startError || endError) return;
    const selection = { scope, productIds: picked.map((product) => product.id) };
    if (target.kind === "main") {
      onSave({ kind: "main", selection });
      return;
    }
    const trimmed = name.trim();
    onSave({
      ...target,
      showcase: {
        ...target.showcase,
        ...selection,
        name: trimmed,
        text: text.trim() || undefined,
        cover: cover ? { ...cover, alt: trimmed } : undefined,
        schedule,
        startsOn: schedule === "dates" ? startsOn : undefined,
        endsOn: schedule === "dates" ? endsOn || undefined : undefined,
      },
    });
  };

  const title =
    target.kind === "main"
      ? "Vitrine de sempre"
      : target.isNew
        ? "Nova vitrine"
        : `Editar ${target.showcase.name}`;

  return (
    <DialogContent
      size="lg"
      title={title}
      description={
        target.kind === "main"
          ? "O que a loja mostra quando nenhuma vitrine temática está no ar."
          : "No período em que estiver no ar, ela entra no lugar da vitrine de sempre."
      }
      icon={<LayoutGrid />}
      footerNote={
        scope === "picked"
          ? formatCount(picked.length, "produto escolhido", "produtos escolhidos")
          : picked.length > 0
            ? `${formatCount(picked.length, "produto", "produtos")} no começo`
            : "Todos os produtos, na ordem de sempre"
      }
      footer={
        <>
          <Button variant="ghost" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit" form="showcase-form">
            Salvar
          </Button>
        </>
      }
    >
      <form
        id="showcase-form"
        noValidate
        className="flex flex-col gap-5 pb-6"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        {themed ? (
          <Block title="Capa">
            <ShowcaseCover name={name} text={text} cover={cover} size="preview" />
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                readPhoto(file, BANNER_SIDE).then(
                  (src) => {
                    setCover({ src, alt: name });
                    setPhotoError(false);
                  },
                  () => setPhotoError(true),
                );
              }}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => fileInput.current?.click()}>
                <ImagePlus aria-hidden />
                {cover ? "Trocar a imagem" : "Escolher uma imagem"}
              </Button>
              {cover ? (
                <Button variant="ghost" size="sm" onClick={() => setCover(undefined)}>
                  Tirar a imagem
                </Button>
              ) : null}
              <p role={photoError ? "alert" : undefined} className="text-body-sm text-text-muted">
                {photoError
                  ? "Não deu para abrir esta imagem. Tente outra."
                  : "Opcional. Imagens deitadas ficam melhores."}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nome" error={tried ? nameError : undefined}>
                {(field) => (
                  <Input
                    {...field}
                    value={name}
                    autoComplete="off"
                    placeholder="Ex.: Dia das Mães"
                    onChange={(event) => setName(event.target.value)}
                  />
                )}
              </Field>
              <Field label="Frase da capa" optional>
                {(field) => (
                  <Input
                    {...field}
                    value={text}
                    autoComplete="off"
                    placeholder="Ex.: Presentes para quem cuida de você"
                    onChange={(event) => setText(event.target.value)}
                  />
                )}
              </Field>
            </div>
          </Block>
        ) : null}

        {themed ? (
          <Block title="Quando aparece">
            <Segmented
              label="Quando a vitrine aparece"
              value={schedule}
              onChange={setSchedule}
              options={scheduleOptions}
              className="sm:max-w-(--c-showcase-segmented-width)"
            />
            <p className="text-body-sm text-text-muted">{scheduleHint[schedule]}</p>
            {schedule === "dates" ? (
              <div className="grid gap-3 sm:max-w-(--c-showcase-segmented-width) sm:grid-cols-2">
                <Field label="Começa em" error={tried ? startError : undefined}>
                  {(field) => (
                    <Input
                      {...field}
                      type="date"
                      value={startsOn}
                      placeholder="dd/mm/aaaa"
                      onChange={(event) => setStartsOn(event.target.value)}
                    />
                  )}
                </Field>
                <Field label="Termina em" optional error={tried ? endError : undefined}>
                  {(field) => (
                    <Input
                      {...field}
                      type="date"
                      value={endsOn}
                      min={startsOn || undefined}
                      placeholder="dd/mm/aaaa"
                      onChange={(event) => setEndsOn(event.target.value)}
                    />
                  )}
                </Field>
              </div>
            ) : null}
          </Block>
        ) : null}

        <Block title="Produtos">
          <Segmented
            label="Quais produtos aparecem"
            value={scope}
            onChange={setScope}
            options={scopeOptions}
            className="sm:max-w-(--c-showcase-segmented-width)"
          />
          <p className="text-body-sm text-text-muted">
            {scope === "picked"
              ? "Só os produtos marcados aparecem, nesta ordem."
              : "Todos aparecem. Os marcados vêm primeiro, nesta ordem, como destaque."}
          </p>
          {picked.length > 0 ? (
            <PickedList picked={picked} onMove={move} onRemove={(product) => toggle(product)} />
          ) : null}
          {tried && productsError ? (
            <p role="alert" className="text-body-sm text-danger">
              {productsError}
            </p>
          ) : null}
          <ProductPicker products={products} chosen={productIds} onToggle={toggle} />
        </Block>
      </form>
    </DialogContent>
  );
}

type ShowcaseFormProps = Omit<FormProps, "target"> & { target: ShowcaseTarget | null };

/** Window to set up a showcase: cover, period and products. Rebuilt each time it opens. */
export function ShowcaseForm({ target, ...props }: ShowcaseFormProps) {
  return (
    <Dialog open={target !== null} onOpenChange={(next) => (next ? undefined : props.onDone())}>
      {target ? (
        <Form
          key={target.kind === "main" ? "main" : target.showcase.id}
          target={target}
          {...props}
        />
      ) : null}
    </Dialog>
  );
}
