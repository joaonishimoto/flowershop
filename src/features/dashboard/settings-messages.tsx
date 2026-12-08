"use client";

import { useState } from "react";

import type { Store } from "@/data/schemas/store";
import { Button } from "@/design-system/components/button";
import { Field } from "@/design-system/components/field";
import { Textarea } from "@/design-system/components/input";
import { toast } from "@/design-system/components/toast";

import { useDashboardStore } from "./dashboard-store";
import {
  defaultMessages,
  fillMessage,
  messageLabel,
  messagePlaceholders,
  type MessageKey,
} from "./messages";
import { useMessageTemplates } from "./use-messages";

const keys = Object.keys(defaultMessages) as MessageKey[];

/** When each message is used, so the shop knows what it is editing. */
const usedWhen: Record<MessageKey, string> = {
  confirmed: "Quando você confirma o pedido.",
  out: "Quando o pedido sai para entrega ou fica pronto para retirada.",
  delivered: "Depois da entrega.",
  reminder: "Para o cliente que tem uma data importante chegando.",
  comeback: "Para o cliente que não compra há um tempo.",
};

/** Invented values, only to show how the message reads when it is sent. */
const sample = (storeName: string): Record<string, string> => ({
  nome: "Ana",
  loja: storeName,
  pedido: "1042",
  para: "Helena",
  quando: "Entrega dia 12 de mai, 8h às 12h",
  saiu: "saiu para entrega agora e chega no horário combinado (8h às 12h)",
  data: "aniversário da mãe",
  dia: "14 de mar",
});

/** The ready-made WhatsApp texts, in the shop's own words. */
export function MessagesForm({ store }: { store: Store }) {
  const saved = useMessageTemplates();
  const saveMessageTemplate = useDashboardStore((state) => state.saveMessageTemplate);
  const [texts, setTexts] = useState<Record<MessageKey, string>>(() => ({
    ...defaultMessages,
    ...saved,
  }));
  const [tried, setTried] = useState(false);
  const empty = (key: MessageKey) => texts[key].trim() === "";

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (keys.some(empty)) return;
        for (const key of keys) {
          const text = texts[key].trim();
          saveMessageTemplate(store.id, key, text === defaultMessages[key] ? null : text);
        }
        toast("Mensagens salvas");
      }}
      className="flex max-w-prose flex-col gap-5"
    >
      <p className="text-body-sm text-text-muted">
        O painel abre o WhatsApp com o texto pronto e você só envia. As palavras entre chaves são
        trocadas sozinhas pelos dados do cliente e do pedido.
      </p>
      {keys.map((key) => (
        <section
          key={key}
          className="flex flex-col gap-2 border-t border-border pt-5"
          aria-label={messageLabel[key]}
        >
          <Field
            label={messageLabel[key]}
            hint={usedWhen[key]}
            error={
              tried && empty(key) ? "Escreva a mensagem ou volte ao texto original." : undefined
            }
          >
            {(field) => (
              <Textarea
                placeholder="Escreva a mensagem"
                {...field}
                value={texts[key]}
                onChange={(event) => setTexts((all) => ({ ...all, [key]: event.target.value }))}
              />
            )}
          </Field>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-body-sm text-text-muted">Incluir:</span>
            {messagePlaceholders[key].map((word) => (
              <Button
                key={word}
                variant="secondary"
                size="sm"
                aria-label={`Incluir ${word} em ${messageLabel[key]}`}
                onClick={() =>
                  setTexts((all) => ({ ...all, [key]: `${all[key].trimEnd()} {${word}}` }))
                }
              >
                {`{${word}}`}
              </Button>
            ))}
            {texts[key] !== defaultMessages[key] ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setTexts((all) => ({ ...all, [key]: defaultMessages[key] }))}
              >
                Voltar ao texto original
              </Button>
            ) : null}
          </div>
          <p className="rounded-md bg-surface-sunken px-3 py-2 text-body-sm">
            <span className="block text-caption text-text-muted">Como o cliente recebe</span>
            {fillMessage(texts[key], sample(store.name))}
          </p>
        </section>
      ))}
      <Button type="submit" className="self-start">
        Salvar as mensagens
      </Button>
    </form>
  );
}
