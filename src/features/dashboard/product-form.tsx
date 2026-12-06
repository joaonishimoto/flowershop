"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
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
import { formatPriceInput, parsePrice } from "@/lib/format";

import { useDashboardStore } from "./dashboard-store";

const price = (message: string) =>
  z.string().refine((value) => parsePrice(value) !== null, message);

const formSchema = z.object({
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
});

type FormProps = { storeId: string; product: Product | null; onDone: () => void };

function Form({ storeId, product, onDone }: FormProps) {
  const saveProduct = useDashboardStore((state) => state.saveProduct);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: toValues(product) });
  const sizes = useFieldArray({ control, name: "sizes" });

  const submit = handleSubmit((values) => {
    saveProduct({
      ...product,
      id: product?.id ?? `custom-${crypto.randomUUID()}`,
      storeId,
      name: values.name,
      description: values.description,
      type: values.type,
      price: parsePrice(values.price) ?? 0,
      sizes: values.sizes.map((size) => ({
        id: size.id,
        label: size.label,
        priceDelta: parsePrice(size.priceDelta) ?? 0,
      })),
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
          <Field label="Preço (R$)" error={errors.price?.message}>
            {(field) => <Input {...field} inputMode="decimal" {...register("price")} />}
          </Field>
        </div>

        <fieldset className="flex flex-col gap-2">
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
