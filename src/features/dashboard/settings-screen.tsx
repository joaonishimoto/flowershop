"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import type { DeliveryConfig } from "@/data/schemas/store-config";
import type { Store } from "@/data/schemas/store";
import { Alert } from "@/design-system/components/alert";
import { Badge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import { Checkbox } from "@/design-system/components/checkbox";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/components/tabs";
import { toast } from "@/design-system/components/toast";
import { getTheme, themes, type StoreTheme } from "@/design-system/themes";
import { isHexColor } from "@/design-system/themes/color";
import { ThemeScope } from "@/design-system/themes/theme-scope";
import { radiusOptions, storeThemeSchema } from "@/design-system/themes/types";
import { FlowerArt } from "@/features/storefront/flower-art";
import { formatPrice, formatPriceInput, parsePrice } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore, type ThemeDraft } from "./dashboard-store";
import { Screen } from "./screen";

const brandSchema = storeThemeSchema.pick({
  brand: true,
  accent: true,
  headingFontName: true,
  radius: true,
});
type BrandValues = z.infer<typeof brandSchema>;

const fonts = themes
  .map((theme) => ({ name: theme.headingFontName, value: theme.headingFont }))
  .filter((font, index, all) => all.findIndex((item) => item.name === font.name) === index);
const radiusLabel = { sharp: "Retos", soft: "Suaves", round: "Arredondados" } as const;

const toDraft = (values: BrandValues): ThemeDraft => ({
  ...values,
  headingFont: fonts.find((font) => font.name === values.headingFontName)?.value ?? fonts[0].value,
});

function Preview({ store, theme }: { store: Store; theme: StoreTheme }) {
  const { products } = useDashboard();
  const product = products[0];

  return (
    <ThemeScope
      theme={theme}
      aria-label="Prévia da vitrine"
      className="flex flex-col gap-4 rounded-lg border border-border bg-bg p-5 text-text"
    >
      <p className="font-heading text-title font-semibold">{store.name}</p>
      <div className="flex gap-4">
        <div className="relative aspect-4/5 w-28 shrink-0 overflow-hidden rounded-lg bg-brand-subtle">
          <FlowerArt seed={product?.id ?? store.id} />
        </div>
        <div className="flex min-w-0 flex-col items-start gap-2">
          <Badge tone="accent">Novidade</Badge>
          <p className="font-heading text-subheading font-semibold">
            {product?.name ?? "Buquê da casa"}
          </p>
          <p className="text-body-sm text-brand-text">{formatPrice(product?.price ?? 12900)}</p>
          <Button size="sm">Adicionar à cesta</Button>
        </div>
      </div>
    </ThemeScope>
  );
}

function ColorField({
  label,
  value,
  fallback,
  error,
  onPick,
  input,
}: {
  label: string;
  value: string;
  /** Shown in the picker while the typed code is not a full colour yet. */
  fallback: string;
  error?: string;
  onPick: (value: string) => void;
  input: ReturnType<ReturnType<typeof useForm<BrandValues>>["register"]>;
}) {
  return (
    <Field label={label} error={error} hint="Código da cor com 6 dígitos, começando com #">
      {(field) => (
        <div className="flex gap-2">
          <input
            type="color"
            aria-label={`${label}: escolher na paleta`}
            value={isHexColor(value) ? value : fallback}
            onChange={(event) => onPick(event.target.value)}
            className="h-(--c-control-height-md) w-(--c-control-height-md) shrink-0 cursor-pointer rounded-md border border-border bg-surface p-1 focus-ring"
          />
          <Input {...field} className="font-mono" {...input} />
        </div>
      )}
    </Field>
  );
}

function BrandForm({ store }: { store: Store }) {
  const base = getTheme(store.themeId);
  const saved = useDashboardStore((state) => state.themeDrafts[store.id]);
  const saveThemeDraft = useDashboardStore((state) => state.saveThemeDraft);
  const resetThemeDraft = useDashboardStore((state) => state.resetThemeDraft);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<BrandValues>({
    resolver: zodResolver(brandSchema),
    mode: "onChange",
    defaultValues: saved ?? base,
  });
  const values = useWatch({ control });

  // The preview follows the form, and keeps the last valid look while a colour is half typed.
  const candidate = storeThemeSchema.safeParse({ ...base, ...toDraft({ ...base, ...values }) });
  const preview = candidate.success ? candidate.data : { ...base, ...saved };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        noValidate
        onSubmit={handleSubmit((data) => {
          saveThemeDraft(store.id, toDraft(data));
          toast("Marca salva");
        })}
        className="flex min-w-0 flex-col gap-5"
      >
        <ColorField
          label="Cor da marca"
          value={values.brand ?? base.brand}
          fallback={base.brand}
          error={errors.brand ? "Use um código de 6 dígitos começando com #" : undefined}
          onPick={(value) => setValue("brand", value, { shouldValidate: true })}
          input={register("brand")}
        />
        <ColorField
          label="Cor de apoio"
          value={values.accent ?? base.accent}
          fallback={base.accent}
          error={errors.accent ? "Use um código de 6 dígitos começando com #" : undefined}
          onPick={(value) => setValue("accent", value, { shouldValidate: true })}
          input={register("accent")}
        />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Fonte dos títulos">
            {(field) => (
              <Select {...field} {...register("headingFontName")}>
                {fonts.map((font) => (
                  <option key={font.name} value={font.name}>
                    {font.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Cantos">
            {(field) => (
              <Select {...field} {...register("radius")}>
                {radiusOptions.map((radius) => (
                  <option key={radius} value={radius}>
                    {radiusLabel[radius]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <p className="text-body-sm text-text-muted">
          O sistema ajusta sozinho as cores de texto, o modo escuro e os tons claros para manter a
          leitura.
        </p>
        <div className="flex gap-2">
          <Button type="submit">Salvar a marca</Button>
          <Button
            variant="ghost"
            onClick={() => {
              resetThemeDraft(store.id);
              reset(base);
            }}
          >
            Voltar ao original
          </Button>
        </div>
      </form>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="text-body-sm font-semibold text-text-muted">Prévia</p>
        <Preview store={store} theme={preview} />
      </div>
    </div>
  );
}

const weekdays = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const deliverySchema = z.object({
  sameDayCutoffHour: z.string(),
  closedWeekdays: z.array(z.number()),
  fees: z.record(
    z.string(),
    z.string().refine((value) => parsePrice(value) !== null, "Informe a taxa, como 12,00"),
  ),
});
type DeliveryValues = z.infer<typeof deliverySchema>;

function DeliveryForm({ store, delivery }: { store: Store; delivery: DeliveryConfig }) {
  const saveDeliveryEdit = useDashboardStore((state) => state.saveDeliveryEdit);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<DeliveryValues>({
    resolver: zodResolver(deliverySchema),
    defaultValues: {
      sameDayCutoffHour: String(delivery.sameDayCutoffHour),
      closedWeekdays: delivery.closedWeekdays,
      fees: Object.fromEntries(
        delivery.neighborhoods.map((item) => [item.id, formatPriceInput(item.fee)]),
      ),
    },
  });
  const closed = useWatch({ control, name: "closedWeekdays" });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        saveDeliveryEdit(store.id, {
          sameDayCutoffHour: Number(values.sameDayCutoffHour),
          closedWeekdays: values.closedWeekdays,
          fees: Object.fromEntries(
            Object.entries(values.fees).map(([id, fee]) => [id, parsePrice(fee) ?? 0]),
          ),
        });
        toast("Entrega salva");
      })}
      className="flex max-w-prose flex-col gap-6"
    >
      <Field
        label="Entrega no mesmo dia até"
        hint="Pedidos feitos depois desta hora ficam para o dia seguinte."
      >
        {(field) => (
          <Select {...field} className="max-w-40" {...register("sameDayCutoffHour")}>
            {Array.from({ length: 13 }, (_, index) => index + 8).map((hour) => (
              <option key={hour} value={hour}>
                {hour}h
              </option>
            ))}
          </Select>
        )}
      </Field>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-body-sm font-semibold">Dias sem entrega</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {weekdays.map((name, day) => (
            <Checkbox
              key={name}
              label={name}
              checked={closed.includes(day)}
              onCheckedChange={(checked) =>
                setValue(
                  "closedWeekdays",
                  checked === true ? [...closed, day] : closed.filter((item) => item !== day),
                )
              }
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-body-sm font-semibold">
          Taxa de entrega por bairro (R$)
        </legend>
        <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
          {delivery.neighborhoods.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-4 py-2">
              <label htmlFor={`fee-${item.id}`} className="min-w-0 flex-1 truncate text-body-sm">
                {item.name}
              </label>
              <Input
                id={`fee-${item.id}`}
                inputMode="decimal"
                className="w-28 text-right tabular-nums"
                aria-invalid={errors.fees?.[item.id] ? true : undefined}
                {...register(`fees.${item.id}`)}
              />
            </li>
          ))}
        </ul>
        {errors.fees ? (
          <p role="alert" className="text-body-sm text-danger">
            Informe cada taxa como um valor em reais, por exemplo 12,00.
          </p>
        ) : null}
      </fieldset>

      <Button type="submit" className="self-start">
        Salvar a entrega
      </Button>
    </form>
  );
}

export function SettingsScreen() {
  const { store, delivery } = useDashboard();

  return (
    <Screen title="Configurações">
      <Alert tone="info" title="Fica salvo neste navegador">
        Nesta versão de demonstração as mudanças valem para o painel. Elas chegam à vitrine quando o
        sistema tiver servidor.
      </Alert>
      <Tabs defaultValue="brand">
        <TabsList>
          <TabsTrigger value="brand">Marca</TabsTrigger>
          <TabsTrigger value="delivery">Entrega</TabsTrigger>
        </TabsList>
        <TabsContent value="brand">
          <BrandForm key={store.id} store={store} />
        </TabsContent>
        <TabsContent value="delivery">
          {delivery ? <DeliveryForm key={store.id} store={store} delivery={delivery} /> : null}
        </TabsContent>
      </Tabs>
    </Screen>
  );
}
