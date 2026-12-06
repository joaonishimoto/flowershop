"use client";

import { Checkbox } from "@/design-system/components/checkbox";
import { Field } from "@/design-system/components/field";
import { Textarea } from "@/design-system/components/input";
import { cn } from "@/lib/cn";

export type CardMessage = { text: string; anonymous: boolean };

type CardMessageFieldProps = {
  value: CardMessage;
  onChange: (value: CardMessage) => void;
  suggestions?: readonly string[];
  maxLength?: number;
};

const DEFAULT_SUGGESTIONS = [
  "Com todo o meu amor.",
  "Feliz aniversário!",
  "Parabéns pela conquista!",
];

/** The handwritten card that goes with the flowers. */
export function CardMessageField({
  value,
  onChange,
  suggestions = DEFAULT_SUGGESTIONS,
  maxLength = 240,
}: CardMessageFieldProps) {
  const remaining = maxLength - value.text.length;

  return (
    <div className="flex flex-col gap-3">
      <Field
        label="Mensagem do cartão"
        optional
        hint="Escrevemos à mão e enviamos junto com as flores."
      >
        {(control) => (
          <Textarea
            {...control}
            value={value.text}
            maxLength={maxLength}
            onChange={(event) => onChange({ ...value, text: event.target.value })}
            placeholder="Escreva algo especial"
          />
        )}
      </Field>
      <div className="flex flex-wrap items-center gap-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onChange({ ...value, text: suggestion })}
            className="rounded-full border border-border-strong px-3 py-1 text-body-sm focus-ring transition-colors duration-fast hover:bg-surface-sunken"
          >
            {suggestion}
          </button>
        ))}
        <span
          aria-live="polite"
          className={cn(
            "ml-auto text-body-sm tabular-nums",
            remaining <= 20 ? "text-warning" : "text-text-muted",
          )}
        >
          {remaining} caracteres restantes
        </span>
      </div>
      <Checkbox
        checked={value.anonymous}
        onCheckedChange={(checked) => onChange({ ...value, anonymous: checked === true })}
        label="Entrega anônima"
        description="Não informamos quem enviou as flores."
      />
    </div>
  );
}
