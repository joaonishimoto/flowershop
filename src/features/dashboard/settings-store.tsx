"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MapPin } from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import type { Store } from "@/data/schemas/store";
import { Button } from "@/design-system/components/button";
import { Field } from "@/design-system/components/field";
import { FormSection } from "@/design-system/components/form-section";
import { Input } from "@/design-system/components/input";
import { toast } from "@/design-system/components/toast";
import { cepDigits, formatCep, lookupCep } from "@/lib/cep";
import { cityName } from "@/lib/delivery-area";

import { useDashboardStore } from "./dashboard-store";

const required = (message: string) => z.string().trim().min(1, message);

const schema = z.object({
  name: z.string().trim().min(2, "Diga o nome da loja"),
  tagline: z.string().trim(),
  whatsapp: z
    .string()
    .trim()
    .refine(
      (value) => [10, 11].includes(value.replace(/\D/g, "").length),
      "Informe o número com DDD, como (11) 91234-5678",
    ),
  cep: z.string().refine((value) => cepDigits(value).length === 8, "Informe o CEP com 8 números"),
  street: required("Diga a rua"),
  number: required("Diga o número, ou S/N"),
  complement: z.string().trim(),
  district: required("Diga o bairro"),
  city: z.string().trim().min(2, "Diga a cidade"),
  state: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/, "Use a sigla, como SP"),
});
type Values = z.infer<typeof schema>;

type CepState = "idle" | "searching" | "found" | "unknown" | "offline";

/** Who the shop is, where it is and how customers reach it. */
export function StoreForm({ store }: { store: Store }) {
  const saveStoreEdit = useDashboardStore((state) => state.saveStoreEdit);
  const address = store.address;
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors, isDirty },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: store.name,
      tagline: store.tagline,
      whatsapp: store.whatsapp ?? "",
      cep: address ? formatCep(address.cep) : "",
      street: address?.street ?? "",
      number: address?.number ?? "",
      complement: address?.complement ?? "",
      district: address?.district ?? "",
      city: address?.city ?? cityName(store.city),
      state: address?.state ?? store.city.split(/,| - /)[1]?.trim() ?? "",
    },
  });
  const [cepState, setCepState] = useState<CepState>("idle");
  const lookup = useRef<AbortController | null>(null);

  async function fillFromCep(value: string) {
    if (cepDigits(value).length !== 8) return;
    lookup.current?.abort();
    const controller = new AbortController();
    lookup.current = controller;
    setCepState("searching");
    const result = await lookupCep(value, controller.signal);
    if (controller.signal.aborted) return;
    setCepState(result.status);
    if (result.status !== "found") return;
    const { place } = result;
    const fill = { shouldDirty: true, shouldValidate: true } as const;
    if (place.street) setValue("street", place.street, fill);
    if (place.district) setValue("district", place.district, fill);
    setValue("city", place.city, fill);
    setValue("state", place.state, fill);
    setFocus(place.street ? "number" : "street");
  }

  const cepRegister = register("cep");

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        const state = values.state.toUpperCase();
        saveStoreEdit(store.id, {
          name: values.name,
          tagline: values.tagline,
          whatsapp: values.whatsapp,
          city: `${values.city}, ${state}`,
          address: {
            cep: cepDigits(values.cep),
            street: values.street,
            number: values.number,
            complement: values.complement,
            district: values.district,
            city: values.city,
            state,
          },
        });
        reset({ ...values, state });
        toast("Dados da loja salvos");
      })}
      className="flex flex-col"
    >
      <div className="flex flex-col divide-y divide-border">
        <FormSection
          title="Identidade"
          description="Como a loja aparece na vitrine e nas mensagens."
        >
          <Field label="Nome da loja" error={errors.name?.message}>
            {(field) => (
              <Input
                {...field}
                autoComplete="organization"
                placeholder="Ex.: Ateliê das Flores"
                {...register("name")}
              />
            )}
          </Field>
          <Field
            label="Frase da loja"
            optional
            hint="Uma linha que aparece abaixo do nome na vitrine."
          >
            {(field) => (
              <Input
                {...field}
                placeholder="Ex.: Flores frescas na porta de quem você ama"
                {...register("tagline")}
              />
            )}
          </Field>
        </FormSection>

        <FormSection
          title="Endereço"
          description="De onde saem as entregas e onde o cliente retira. Aparece no mapa das entregas."
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              label="CEP"
              error={errors.cep?.message}
              hint={
                cepState === "unknown"
                  ? "CEP não encontrado. Preencha o endereço abaixo."
                  : cepState === "offline"
                    ? "Não deu para buscar o CEP agora. Preencha abaixo."
                    : undefined
              }
            >
              {(field) => (
                <div className="relative">
                  <Input
                    {...field}
                    inputMode="numeric"
                    autoComplete="postal-code"
                    placeholder="00000-000"
                    {...cepRegister}
                    onChange={(event) => {
                      event.target.value = formatCep(event.target.value);
                      void cepRegister.onChange(event);
                      void fillFromCep(event.target.value);
                    }}
                  />
                  {cepState === "searching" ? (
                    <Loader2
                      className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-text-muted"
                      aria-label="Buscando o CEP"
                    />
                  ) : cepState === "found" ? (
                    <MapPin
                      className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-brand-text"
                      aria-label="Endereço encontrado"
                    />
                  ) : null}
                </div>
              )}
            </Field>
          </div>
          <Field label="Rua" error={errors.street?.message}>
            {(field) => (
              <Input
                {...field}
                autoComplete="address-line1"
                placeholder="Ex.: Rua das Flores"
                {...register("street")}
              />
            )}
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Número" error={errors.number?.message}>
              {(field) => <Input {...field} placeholder="Ex.: 120" {...register("number")} />}
            </Field>
            <div className="sm:col-span-2">
              <Field label="Complemento" optional>
                {(field) => (
                  <Input
                    {...field}
                    autoComplete="address-line2"
                    placeholder="Loja, sala, bloco"
                    {...register("complement")}
                  />
                )}
              </Field>
            </div>
          </div>
          <Field label="Bairro" error={errors.district?.message}>
            {(field) => <Input {...field} placeholder="Ex.: Centro" {...register("district")} />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Field label="Cidade" error={errors.city?.message}>
                {(field) => (
                  <Input
                    {...field}
                    autoComplete="address-level2"
                    placeholder="Ex.: São Paulo"
                    {...register("city")}
                  />
                )}
              </Field>
            </div>
            <Field label="UF" error={errors.state?.message}>
              {(field) => (
                <Input
                  {...field}
                  maxLength={2}
                  autoComplete="address-level1"
                  className="uppercase"
                  placeholder="SP"
                  {...register("state")}
                />
              )}
            </Field>
          </div>
        </FormSection>

        <FormSection title="Contato" description="O número que recebe os pedidos e as dúvidas.">
          <Field
            label="WhatsApp da loja"
            error={errors.whatsapp?.message}
            hint="É para este número que os clientes escrevem."
          >
            {(field) => (
              <Input
                {...field}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(11) 91234-5678"
                {...register("whatsapp")}
              />
            )}
          </Field>
        </FormSection>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
        {isDirty ? (
          <span className="text-body-sm text-text-muted">Há mudanças não salvas</span>
        ) : null}
        <Button type="submit">Salvar a loja</Button>
      </div>
    </form>
  );
}
