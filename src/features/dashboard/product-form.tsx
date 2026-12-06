"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Package, Plus, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import {
  occasionLabel,
  occasions,
  productTypeLabel,
  productTypes,
  type Product,
} from "@/data/schemas/product";
import { Button } from "@/design-system/components/button";
import { Checkbox } from "@/design-system/components/checkbox";
import { Dialog, SheetContent } from "@/design-system/components/dialog";
import { Field } from "@/design-system/components/field";
import { Input, Textarea } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import { toast } from "@/design-system/components/toast";
import type { AddOn } from "@/data/schemas/store-config";
import { bundleChoices, bundleChoiceValue, parseBundleChoice } from "@/lib/bundles";
import { formatPrice, formatPriceInput, parsePrice } from "@/lib/format";

import { useDashboardStore } from "./dashboard-store";

const price = (message: string) =>
  z.string().refine((value) => parsePrice(value) !== null, message);

const wholeNumber = (text: string) => (/^[1-9][0-9]?$/.test(text.trim()) ? Number(text) : null);

const formSchema = z
  .object({
    name: z.string().trim().min(3, "Dê um nome ao produto"),
    description: z.string().trim(),
    type: z.enum(productTypes),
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

const toValues = (product: Product | null): FormValues => ({
  name: product?.name ?? "",
  description: product?.description ?? "",
  type: product?.type ?? "bouquet",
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

const emptyItem = { choice: "", quantity: "1" };

type FormProps = {
  storeId: string;
  product: Product | null;
  /** The catalogue a package is made from. */
  products: Product[];
  addOns: AddOn[];
  onDone: () => void;
};

function Form({ storeId, product, products, addOns, onDone }: FormProps) {
  const saveProduct = useDashboardStore((state) => state.saveProduct);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: toValues(product) });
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
      type: values.type,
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

  return (
    <SheetContent
      title={product ? "Editar produto" : "Novo produto"}
      footer={
        <>
          <Button variant="ghost" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit" form="product-form">
            Salvar
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Field label="Nome" error={errors.name?.message}>
          {(field) => <Input {...field} {...register("name")} />}
        </Field>
        <Field label="Descrição" optional>
          {(field) => <Textarea {...field} {...register("description")} />}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tipo">
            {(field) => (
              <Select {...field} {...register("type")}>
                {productTypes.map((type) => (
                  <option key={type} value={type}>
                    {productTypeLabel[type]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field
            label={isBundle ? "Preço do pacote (R$)" : "Preço (R$)"}
            error={errors.price?.message}
          >
            {(field) => <Input {...field} inputMode="decimal" {...register("price")} />}
          </Field>
        </div>

        <Controller
          control={control}
          name="isBundle"
          render={({ field }) => (
            <Checkbox
              label="É um pacote de produtos"
              description="Junta produtos e adicionais que você já vende, por um preço só."
              checked={field.value}
              onCheckedChange={(checked) => {
                field.onChange(checked === true);
                if (checked === true && items.fields.length === 0) {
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
                  onClick={() => setValue("price", formatPriceInput(sum), { shouldValidate: true })}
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

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-body-sm font-semibold">Ocasiões</legend>
          <Controller
            control={control}
            name="occasions"
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-2">
                {occasions.map((occasion) => (
                  <Checkbox
                    key={occasion}
                    label={occasionLabel[occasion]}
                    checked={field.value.includes(occasion)}
                    onCheckedChange={(checked) =>
                      field.onChange(
                        checked === true
                          ? [...field.value, occasion]
                          : field.value.filter((item) => item !== occasion),
                      )
                    }
                  />
                ))}
              </div>
            )}
          />
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-body-sm font-semibold">Na vitrine</legend>
          {(
            [
              ["available", "Disponível para venda"],
              ["sameDayDelivery", "Entrega no mesmo dia"],
              ["bestSeller", "Destacar como mais vendido"],
            ] as const
          ).map(([name, label]) => (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field }) => (
                <Checkbox
                  label={label}
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                />
              )}
            />
          ))}
        </fieldset>
      </form>
    </SheetContent>
  );
}

type ProductFormProps = FormProps & { open: boolean };

/** Side panel to create or edit a product. The form is rebuilt each time it opens. */
export function ProductForm({ open, ...props }: ProductFormProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : props.onDone())}>
      {open ? <Form key={props.product?.id ?? "new"} {...props} /> : null}
    </Dialog>
  );
}
