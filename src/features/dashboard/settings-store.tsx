"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import type { Store } from "@/data/schemas/store";
import { Button } from "@/design-system/components/button";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { toast } from "@/design-system/components/toast";

import { useDashboardStore } from "./dashboard-store";

const schema = z.object({
  name: z.string().trim().min(2, "Diga o nome da loja"),
  tagline: z.string().trim(),
  city: z.string().trim().min(2, "Diga a cidade"),
  whatsapp: z
    .string()
    .trim()
    .refine(
      (value) => [10, 11].includes(value.replace(/\D/g, "").length),
      "Informe o número com DDD, como (11) 91234-5678",
    ),
});
type Values = z.infer<typeof schema>;

/** What the customer reads about the shop on the storefront and in the messages. */
export function StoreForm({ store }: { store: Store }) {
  const saveStoreEdit = useDashboardStore((state) => state.saveStoreEdit);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: store.name,
      tagline: store.tagline,
      city: store.city,
      whatsapp: store.whatsapp ?? "",
    },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        saveStoreEdit(store.id, values);
        toast("Dados da loja salvos");
      })}
      className="flex max-w-prose flex-col gap-5"
    >
      <Field label="Nome da loja" error={errors.name?.message}>
        {(field) => (
          <Input
            placeholder="Nome da floricultura"
            {...field}
            autoComplete="organization"
            {...register("name")}
          />
        )}
      </Field>
      <Field label="Frase da loja" optional hint="Uma linha que aparece abaixo do nome na vitrine.">
        {(field) => (
          <Input placeholder="Flores frescas todos os dias" {...field} {...register("tagline")} />
        )}
      </Field>
      <Field label="Cidade" error={errors.city?.message}>
        {(field) => <Input placeholder="São Paulo, SP" {...field} {...register("city")} />}
      </Field>
      <Field
        label="WhatsApp da loja"
        error={errors.whatsapp?.message}
        hint="É para este número que os clientes escrevem."
      >
        {(field) => (
          <Input
            placeholder="(11) 91234-5678"
            {...field}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            {...register("whatsapp")}
          />
        )}
      </Field>
      <Button type="submit" className="self-start">
        Salvar a loja
      </Button>
    </form>
  );
}
