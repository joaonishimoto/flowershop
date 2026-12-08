"use client";

import { Gift, ImagePlus } from "lucide-react";
import { useRef, useState } from "react";

import type { AddOn } from "@/data/schemas/store-config";
import { Button } from "@/design-system/components/button";
import { Dialog, DialogContent } from "@/design-system/components/dialog";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { toast } from "@/design-system/components/toast";
import { formatPriceInput, parsePrice } from "@/lib/format";
import { readPhoto } from "@/lib/read-photo";

import { ProductThumb } from "./product-thumb";

type FormProps = {
  storeId: string;
  addOn: AddOn | null;
  onSave: (addOn: AddOn) => void;
  onDone: () => void;
};

function Form({ storeId, addOn, onSave, onDone }: FormProps) {
  const [name, setName] = useState(addOn?.name ?? "");
  const [detail, setDetail] = useState(addOn?.detail ?? "");
  const [price, setPrice] = useState(addOn ? formatPriceInput(addOn.price) : "");
  const [photo, setPhoto] = useState(addOn?.image?.src ?? null);
  const [photoError, setPhotoError] = useState(false);
  const [tried, setTried] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const nameError = name.trim().length < 2 ? "Dê um nome ao adicional" : undefined;
  const priceError = parsePrice(price) === null ? "Informe o preço, como 39,00" : undefined;

  return (
    <DialogContent
      title={addOn ? "Editar adicional" : "Novo adicional"}
      description="O cliente pode somar a qualquer produto na cesta."
      icon={<Gift />}
      tone="accent"
      footer={
        <>
          <Button variant="ghost" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit" form="addon-form">
            Salvar
          </Button>
        </>
      }
    >
      <form
        id="addon-form"
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (nameError || priceError) return;
          const trimmed = name.trim();
          onSave({
            ...addOn,
            id: addOn?.id ?? `addon-${crypto.randomUUID()}`,
            storeId,
            name: trimmed,
            // The short name was written for the old name: the new name stands in.
            shortName: addOn?.name === trimmed ? addOn.shortName : undefined,
            detail: detail.trim() || undefined,
            image: photo ? { src: photo, alt: trimmed } : undefined,
            price: parsePrice(price) ?? 0,
          });
          toast(addOn ? "Adicional atualizado" : "Adicional criado");
          onDone();
        }}
      >
        <div className="flex items-center gap-3">
          <ProductThumb image={photo ? { src: photo, alt: "" } : undefined} size="lg" />
          <div className="flex min-w-0 flex-col items-start gap-1.5">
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
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => fileInput.current?.click()}>
                <ImagePlus aria-hidden />
                {photo ? "Trocar a foto" : "Escolher uma foto"}
              </Button>
              {photo ? (
                <Button variant="ghost" size="sm" onClick={() => setPhoto(null)}>
                  Tirar a foto
                </Button>
              ) : null}
            </div>
            <p role={photoError ? "alert" : undefined} className="text-body-sm text-text-muted">
              {photoError
                ? "Não deu para abrir esta foto. Tente outra."
                : "Aparece nas sugestões da cesta."}
            </p>
          </div>
        </div>
        <Field label="Nome" error={tried ? nameError : undefined}>
          {(field) => (
            <Input
              {...field}
              value={name}
              autoComplete="off"
              placeholder="Como Caixa de bombons"
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </Field>
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <Field label="Detalhe" optional>
            {(field) => (
              <Input
                {...field}
                value={detail}
                autoComplete="off"
                placeholder="Como Caixa com 9"
                onChange={(event) => setDetail(event.target.value)}
              />
            )}
          </Field>
          <div className="w-(--c-catalog-price-width)">
            <Field label="Preço (R$)" error={tried ? priceError : undefined}>
              {(field) => (
                <Input
                  {...field}
                  value={price}
                  inputMode="decimal"
                  placeholder="0,00"
                  className="text-right tabular-nums"
                  onChange={(event) => setPrice(event.target.value)}
                />
              )}
            </Field>
          </div>
        </div>
      </form>
    </DialogContent>
  );
}

type AddOnFormProps = FormProps & { open: boolean };

/** Small window to create or edit an extra. The form is rebuilt each time it opens. */
export function AddOnForm({ open, ...props }: AddOnFormProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : props.onDone())}>
      {open ? <Form key={props.addOn?.id ?? "new"} {...props} /> : null}
    </Dialog>
  );
}
