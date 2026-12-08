"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ImagePlus, Package, Plus, Sparkles, Store, Trash2, Zap } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { occasionLabel, occasions, type Product } from "@/data/schemas/product";
import { Button } from "@/design-system/components/button";
import { Chip } from "@/design-system/components/chip";
import { ChoiceCards } from "@/design-system/components/choice-cards";
import { Dialog, DialogContent } from "@/design-system/components/dialog";
import { Field } from "@/design-system/components/field";
import { Input, Textarea } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import { StepHeading } from "@/design-system/components/step-heading";
import { SwitchField } from "@/design-system/components/switch";
import { toast } from "@/design-system/components/toast";
import type { AddOn } from "@/data/schemas/store-config";
import type { StorefrontCategory } from "@/data/schemas/storefront";
import { categoryOf } from "@/lib/categories";
import { bundleChoices, bundleChoiceValue, parseBundleChoice } from "@/lib/bundles";
import { formatPrice, formatPriceInput, parsePrice } from "@/lib/format";
import { readPhoto } from "@/lib/read-photo";

import { useDashboardStore } from "./dashboard-store";
import { ProductThumb } from "./product-thumb";

const price = (message: string) =>
  z.string().refine((value) => parsePrice(value) !== null, message);

const wholeNumber = (text: string) => (/^[1-9][0-9]?$/.test(text.trim()) ? Number(text) : null);

const formSchema = z
  .object({
    name: z.string().trim().min(3, "Dê um nome ao produto"),
    description: z.string().trim(),
    categoryId: z.string(),
    price: price("Informe o preço, como 129,90"),
    sizes: z.array(
      z.object({
        id: z.string(),
        label: z.string().trim().min(1, "Dê um nome ao tamanho"),
        priceDelta: price("Informe o acréscimo, como 40,00"),
      }),
    ),
    occasions: z.array(z.enum(occasions)),
    available: z.boolean(),
    sameDayDelivery: z.boolean(),
    bestSeller: z.boolean(),
    isBundle: z.boolean(),
    bundleItems: z.array(z.object({ choice: z.string(), quantity: z.string() })),
  })
  .superRefine((values, context) => {
    if (!values.isBundle) return;
    const complete = values.bundleItems.every(
      (item) => item.choice !== "" && wholeNumber(item.quantity) !== null,
    );
    const pieces = values.bundleItems.reduce(
      (total, item) => total + (wholeNumber(item.quantity) ?? 0),
      0,
    );
    if (!complete) {
      context.addIssue({
        code: "custom",
        path: ["bundleItems"],
        message: "Escolha o item e a quantidade em cada linha.",
      });
    } else if (pieces < 2) {
      context.addIssue({
        code: "custom",
        path: ["bundleItems"],
        message: "Um pacote precisa de pelo menos dois itens.",
      });
    }
  });
type FormValues = z.infer<typeof formSchema>;

const toValues = (product: Product | null, categories: StorefrontCategory[]): FormValues => ({
  name: product?.name ?? "",
  description: product?.description ?? "",
  categoryId: (product ? categoryOf(product, categories)?.id : categories[0]?.id) ?? NO_CATEGORY,
  price: product ? formatPriceInput(product.price) : "",
  sizes:
    product?.sizes.map((size) => ({ ...size, priceDelta: formatPriceInput(size.priceDelta) })) ??
    [],
  occasions: product?.occasions ?? [],
  available: product?.available ?? true,
  sameDayDelivery: product?.sameDayDelivery ?? true,
  bestSeller: product?.bestSeller ?? false,
  isBundle: Boolean(product?.bundleItems),
  bundleItems:
    product?.bundleItems?.map((item) => ({
      choice: bundleChoiceValue(item),
      quantity: String(item.quantity),
    })) ?? [],
});

/** Value of the "no category" choice: an empty value would read as the placeholder. */
const NO_CATEGORY = "none";

const emptyItem = { choice: "", quantity: "1" };

/** One numbered block of the form, so the essentials read first and the rest can wait. */
function Block({
  step,
  title,
  done,
  children,
}: {
  step: number;
  title: string;
  done?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <StepHeading step={step} title={title} done={done} />
      {children}
    </section>
  );
}

type FormProps = {
  storeId: string;
  product: Product | null;
  /** The catalogue a package is made from. */
  products: Product[];
  addOns: AddOn[];
  /** The store's categories, offered in the category field. */
  categories: StorefrontCategory[];
  onDone: () => void;
};

function Form({ storeId, product, products, addOns, categories, onDone }: FormProps) {
  const saveProduct = useDashboardStore((state) => state.saveProduct);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: toValues(product, categories),
  });
  const [photo, setPhoto] = useState(product?.image?.src ?? null);
  const [photoError, setPhotoError] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const name = useWatch({ control, name: "name" });
  const sizes = useFieldArray({ control, name: "sizes" });
  const items = useFieldArray({ control, name: "bundleItems" });
  const isBundle = useWatch({ control, name: "isBundle" });
  const chosen = useWatch({ control, name: "bundleItems" });
  const priceText = useWatch({ control, name: "price" });

  const choices = bundleChoices(products, addOns, product?.id);
  const sum = chosen.reduce((total, item) => {
    const choice = choices.find((entry) => entry.value === item.choice);
    return total + (choice?.price ?? 0) * (wholeNumber(item.quantity) ?? 0);
  }, 0);
  const bundlePrice = parsePrice(priceText);
  const saving = bundlePrice === null ? 0 : sum - bundlePrice;

  const submit = handleSubmit((values) => {
    saveProduct({
      ...product,
      id: product?.id ?? `custom-${crypto.randomUUID()}`,
      storeId,
      name: values.name,
      description: values.description,
      // The category is saved by name, so the sample types no longer decide where it sits.
      type: undefined,
      categoryId: values.categoryId === NO_CATEGORY ? undefined : values.categoryId,
      image: photo ? { src: photo, alt: values.name } : undefined,
      price: parsePrice(values.price) ?? 0,
      // A package is sold as it is: its items already say which size goes in.
      sizes: values.isBundle
        ? []
        : values.sizes.map((size) => ({
            id: size.id,
            label: size.label,
            priceDelta: parsePrice(size.priceDelta) ?? 0,
          })),
      bundleItems: values.isBundle
        ? values.bundleItems.flatMap(
            (item) => parseBundleChoice(item.choice, wholeNumber(item.quantity) ?? 1) ?? [],
          )
        : undefined,
      // The storefront compares a package with the sum of its items.
      compareAtPrice: values.isBundle ? undefined : product?.compareAtPrice,
      occasions: values.occasions,
      available: values.available,
      sameDayDelivery: values.sameDayDelivery,
      bestSeller: values.bestSeller,
    });
    toast(product ? "Produto atualizado" : "Produto criado");
    onDone();
  });

  const shownPrice = parsePrice(priceText);
  const onSale = useWatch({ control, name: "available" });

  return (
    <DialogContent
      title={product ? "Editar produto" : "Novo produto"}
      description={product ? "As mudanças entram na vitrine assim que você salvar." : undefined}
      size="lg"
      footer={
        <div className="flex w-full items-center gap-3">
          <span className="flex min-w-0 flex-1 flex-col text-body-sm" aria-live="polite">
            <span className="truncate font-semibold">{name.trim() || "Produto sem nome"}</span>
            <span className="truncate text-text-muted tabular-nums">
              {shownPrice !== null ? formatPrice(shownPrice) : "Sem preço"}
              {onSale ? " · à venda" : " · esgotado"}
            </span>
          </span>
          <Button variant="ghost" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit" form="product-form">
            Salvar
          </Button>
        </div>
      }
    >
      <form
        id="product-form"
        onSubmit={submit}
        noValidate
        className="grid gap-7 pb-1 md:grid-cols-[var(--c-product-form-photo-width)_minmax(0,1fr)] md:gap-8"
      >
        {/* The photo keeps the storefront card's 4:5 shape and stays in view beside the fields. */}
        <div className="flex flex-col gap-2 md:sticky md:top-0 md:self-start">
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              readPhoto(file).then(
                (src) => {
                  setPhoto(src);
                  setPhotoError(false);
                },
                () => setPhotoError(true),
              );
            }}
          />
          <div className="flex items-center gap-4 md:flex-col md:items-stretch md:gap-3">
            {photo ? (
              <ProductThumb
                image={{ src: photo, alt: `Foto de ${name || "produto"}` }}
                sizes="(min-width: 768px) 240px, 112px"
                className="w-(--c-product-form-photo-width-sm) rounded-lg md:w-full"
              />
            ) : (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex aspect-(--c-product-photo-ratio) w-(--c-product-form-photo-width-sm) shrink-0 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border-strong bg-brand-subtle p-3 text-center focus-ring transition-colors duration-fast hover:border-brand md:w-full"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-brand text-on-brand">
                  <ImagePlus className="size-5" aria-hidden />
                </span>
                <span className="text-body-sm font-semibold text-brand-text md:text-body">
                  Escolher uma foto
                </span>
              </button>
            )}
            {photo ? (
              <div className="flex flex-col gap-2 md:flex-row">
                <Button
                  variant="secondary"
                  size="sm"
                  className="md:flex-1"
                  onClick={() => fileInput.current?.click()}
                >
                  <ImagePlus aria-hidden />
                  Trocar
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="md:flex-1"
                  onClick={() => setPhoto(null)}
                >
                  <Trash2 aria-hidden />
                  Tirar
                </Button>
              </div>
            ) : (
              <p className="text-body-sm text-text-muted md:text-center">
                Produto com foto vende mais. Pode ser tirada no celular.
              </p>
            )}
          </div>
          {photoError ? (
            <p role="alert" className="text-body-sm text-danger">
              Não deu para abrir esta foto. Tente outra.
            </p>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col gap-7">
          <Block step={1} title="O essencial" done={name.trim().length >= 3 && shownPrice !== null}>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <Field label="Nome" error={errors.name?.message}>
                  {(field) => (
                    <Input
                      placeholder="O nome que o cliente vê na vitrine"
                      {...field}
                      {...register("name")}
                    />
                  )}
                </Field>
              </div>
              <Field label={isBundle ? "Preço do pacote" : "Preço"} error={errors.price?.message}>
                {(field) => (
                  <Input
                    placeholder="R$ 189,90"
                    {...field}
                    inputMode="decimal"
                    className="tabular-nums"
                    {...register("price")}
                  />
                )}
              </Field>
            </div>
            <Controller
              control={control}
              name="available"
              render={({ field }) => (
                <SwitchField
                  icon={<Store />}
                  label="À venda na vitrine"
                  description="Desligue quando acabar. O produto aparece como esgotado."
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </Block>

          <Block step={2} title="Detalhes">
            <Field label="Descrição" optional>
              {(field) => (
                <Textarea
                  placeholder="O que vem no produto, tamanhos e cores"
                  {...field}
                  {...register("description")}
                />
              )}
            </Field>
            <div className="flex flex-col gap-1.5">
              <span className="text-body-sm font-semibold">Categoria</span>
              <Controller
                control={control}
                name="categoryId"
                render={({ field }) => (
                  <ChoiceCards
                    label="Categoria"
                    layout="pills"
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      ...categories.map((category) => ({
                        value: category.id,
                        label: category.name,
                      })),
                      { value: NO_CATEGORY, label: "Sem categoria" },
                    ]}
                  />
                )}
              />
              {categories.length === 0 ? (
                <p className="text-body-sm text-text-muted">Crie categorias na aba Categorias.</p>
              ) : null}
            </div>

            <Controller
              control={control}
              name="isBundle"
              render={({ field }) => (
                <SwitchField
                  icon={<Package />}
                  label="É um pacote de produtos"
                  description="Junta produtos e adicionais que você já vende, por um preço só."
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    field.onChange(checked);
                    if (checked && items.fields.length === 0) {
                      items.replace([emptyItem, emptyItem]);
                    }
                  }}
                />
              )}
            />

            {isBundle ? (
              <fieldset className="flex min-w-0 flex-col gap-2">
                <legend className="mb-1.5 flex items-center gap-2 text-body-sm font-semibold">
                  <Package className="size-4 text-text-muted" aria-hidden />
                  Itens do pacote
                </legend>
                {items.fields.map((item, index) => (
                  <div key={item.id} className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <Select
                        aria-label={`Item ${index + 1} do pacote`}
                        aria-invalid={
                          errors.bundleItems && chosen[index]?.choice === "" ? true : undefined
                        }
                        {...register(`bundleItems.${index}.choice`)}
                      >
                        <option value="">Escolha um produto</option>
                        {choices.map((choice) => (
                          <option key={choice.value} value={choice.value}>
                            {`${choice.label} · ${formatPrice(choice.price)}`}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="w-16">
                      <Input
                        placeholder="1"
                        aria-label={`Quantidade do item ${index + 1}`}
                        inputMode="numeric"
                        className="text-center"
                        {...register(`bundleItems.${index}.quantity`)}
                      />
                    </div>
                    <Button
                      variant="ghost"
                      className="w-(--c-control-height-md) shrink-0 px-0"
                      aria-label={`Remover o item ${index + 1} do pacote`}
                      onClick={() => items.remove(index)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                ))}
                {errors.bundleItems ? (
                  <p role="alert" className="text-body-sm text-danger">
                    {errors.bundleItems.message ?? errors.bundleItems.root?.message}
                  </p>
                ) : null}
                <Button
                  variant="secondary"
                  size="sm"
                  className="self-start"
                  onClick={() => items.append(emptyItem)}
                >
                  <Plus aria-hidden />
                  Adicionar item
                </Button>

                <div
                  aria-live="polite"
                  className="mt-1 flex flex-col gap-1 rounded-md bg-surface-sunken p-3 text-body-sm"
                >
                  <p className="flex items-center justify-between gap-3">
                    <span className="text-text-muted">Soma dos itens</span>
                    <strong className="tabular-nums">{formatPrice(sum)}</strong>
                  </p>
                  {sum > 0 && bundlePrice !== null ? (
                    <p className="flex items-center justify-between gap-3">
                      <span className="text-text-muted">
                        {saving > 0
                          ? `Desconto do pacote (${Math.round((saving / sum) * 100)}%)`
                          : saving < 0
                            ? "O pacote está mais caro que os itens separados"
                            : "Sem desconto no pacote"}
                      </span>
                      {saving !== 0 ? (
                        <strong className="tabular-nums">{formatPrice(Math.abs(saving))}</strong>
                      ) : null}
                    </p>
                  ) : null}
                  {sum > 0 && bundlePrice !== sum ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="self-start"
                      onClick={() =>
                        setValue("price", formatPriceInput(sum), { shouldValidate: true })
                      }
                    >
                      Usar a soma como preço
                    </Button>
                  ) : null}
                </div>
              </fieldset>
            ) : null}

            <fieldset className={isBundle ? "hidden" : "flex flex-col gap-2"}>
              <legend className="mb-1.5 text-body-sm font-semibold">
                Tamanhos <span className="font-normal text-text-muted">(opcional)</span>
              </legend>
              {sizes.fields.map((size, index) => (
                <div key={size.id} className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <Input
                      aria-label={`Nome do tamanho ${index + 1}`}
                      placeholder="Grande"
                      aria-invalid={errors.sizes?.[index]?.label ? true : undefined}
                      {...register(`sizes.${index}.label`)}
                    />
                  </div>
                  <div className="w-28">
                    <Input
                      aria-label={`Acréscimo do tamanho ${index + 1}, em reais`}
                      placeholder="+ 40,00"
                      inputMode="decimal"
                      aria-invalid={errors.sizes?.[index]?.priceDelta ? true : undefined}
                      {...register(`sizes.${index}.priceDelta`)}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    className="w-(--c-control-height-md) shrink-0 px-0"
                    aria-label={`Remover o tamanho ${index + 1}`}
                    onClick={() => sizes.remove(index)}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </div>
              ))}
              {errors.sizes ? (
                <p role="alert" className="text-body-sm text-danger">
                  Preencha o nome e o acréscimo de cada tamanho, como 40,00.
                </p>
              ) : null}
              <Button
                variant="secondary"
                size="sm"
                className="self-start"
                onClick={() =>
                  sizes.append({ id: `size-${crypto.randomUUID()}`, label: "", priceDelta: "0,00" })
                }
              >
                <Plus aria-hidden />
                Adicionar tamanho
              </Button>
            </fieldset>
          </Block>

          <Block step={3} title="Na vitrine">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1.5 text-body-sm font-semibold">Ocasiões</legend>
              <Controller
                control={control}
                name="occasions"
                render={({ field }) => (
                  <div className="flex flex-wrap gap-2">
                    {occasions.map((occasion) => {
                      const on = field.value.includes(occasion);
                      return (
                        <Chip
                          key={occasion}
                          pressed={on}
                          onClick={() =>
                            field.onChange(
                              on
                                ? field.value.filter((item) => item !== occasion)
                                : [...field.value, occasion],
                            )
                          }
                        >
                          {on ? <Check aria-hidden className="size-4" /> : null}
                          {occasionLabel[occasion]}
                        </Chip>
                      );
                    })}
                  </div>
                )}
              />
            </fieldset>

            <div className="flex flex-col gap-2">
              {(
                [
                  [
                    "sameDayDelivery",
                    "Entrega no mesmo dia",
                    "Aparece com o selo de entrega hoje.",
                    <Zap key="icon" />,
                  ],
                  [
                    "bestSeller",
                    "Destacar como mais vendido",
                    "Ganha a etiqueta Mais vendido na vitrine.",
                    <Sparkles key="icon" />,
                  ],
                ] as const
              ).map(([name, label, description, icon]) => (
                <Controller
                  key={name}
                  control={control}
                  name={name}
                  render={({ field }) => (
                    <SwitchField
                      icon={icon}
                      label={label}
                      description={description}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              ))}
            </div>
          </Block>
        </div>
      </form>
    </DialogContent>
  );
}

type ProductFormProps = FormProps & { open: boolean };

/** Modal to create or edit a product, with its photo beside the fields. The form is rebuilt each time it opens. */
export function ProductForm({ open, ...props }: ProductFormProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : props.onDone())}>
      {open ? <Form key={props.product?.id ?? "new"} {...props} /> : null}
    </Dialog>
  );
}
