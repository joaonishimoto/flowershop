"use client";

import { ArrowLeft, Check, RotateCcw } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";

import { Button, buttonVariants } from "@/design-system/components/button";
import { Dialog, DialogContent } from "@/design-system/components/dialog";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { cn } from "@/lib/cn";
import { formatPriceShort } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

import { useCartLines, useCartStore } from "./cart-store";
import { FLIGHT_PHOTO, flyToCart } from "./fly-to-cart";
import {
  answerLabel,
  budgetRanges,
  countMatches,
  quizQuestions,
  recommend,
  type QuizAnswers,
  type Suggestion,
} from "./quiz";
import { useStorefront } from "./storefront-provider";
import { returnFocus, scrollToCatalog, useStorefrontUi } from "./storefront-ui-store";

const price = formatPriceShort;

function Progress({ step }: { step: number }) {
  return (
    <div aria-hidden className="flex gap-1.5">
      {quizQuestions.map((question, index) => (
        <span
          key={question.key}
          className={cn(
            "h-1 flex-1 rounded-full transition-colors duration-slow",
            index <= step ? "bg-accent-text" : "bg-border",
          )}
        />
      ))}
    </div>
  );
}

function SuggestionCard({ suggestion, best }: { suggestion: Suggestion; best: boolean }) {
  const { storeId } = useStorefront();
  const add = useCartStore((state) => state.add);
  const openProduct = useStorefrontUi((state) => state.openProduct);
  const inCart = useCartLines(storeId).some((line) => line.productId === suggestion.product.id);
  const { product, addOns } = suggestion;
  const detail = [
    suggestion.sizeDetail,
    ...addOns.map((addOn) => (addOn.shortName ?? addOn.name).toLowerCase()),
  ]
    .filter(Boolean)
    .join(" + ");

  return (
    <li
      className={cn(
        "relative flex animate-rise-in gap-4 rounded-md border bg-surface p-3",
        best ? "border-accent-text" : "border-border",
      )}
    >
      {best ? (
        <span className="absolute -top-2.5 left-3 rounded-full bg-accent-solid px-2.5 py-0.5 text-caption font-semibold text-on-accent-solid">
          Melhor escolha
        </span>
      ) : null}
      {product.image ? (
        <span
          {...{ [FLIGHT_PHOTO]: "" }}
          className="relative block aspect-4/5 w-24 shrink-0 self-start overflow-hidden rounded-sm bg-surface-sunken sm:w-28"
        >
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="112px"
            className="object-cover"
          />
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="font-heading text-subheading">{product.name}</h3>
        <p className="font-semibold">
          {price(suggestion.total)}{" "}
          <span className="text-body-sm font-normal text-text-muted">{detail}</span>
        </p>
        <ul className="flex flex-col gap-0.5 text-body-sm text-text-muted">
          {suggestion.reasons.map((reason) => (
            <li key={reason.text} className={cn("flex gap-1.5", reason.warning && "text-warning")}>
              <Check className="mt-1 size-3.5 shrink-0" aria-hidden />
              {reason.text}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap gap-2 pt-1.5">
          <Button
            size="sm"
            variant={inCart ? "secondary" : "primary"}
            onClick={(event) => {
              flyToCart(event.currentTarget);
              add(storeId, {
                productId: product.id,
                sizeId: suggestion.sizeId,
                addOnIds: addOns.map((addOn) => addOn.id),
                quantity: 1,
              });
            }}
          >
            {inCart ? (
              <>
                <Check aria-hidden />
                Na cesta
              </>
            ) : (
              `Adicionar · ${price(suggestion.total)}`
            )}
          </Button>
          <Button variant="outline" size="sm" onClick={() => openProduct(product.id)}>
            Detalhes
            <span className="sr-only"> de {product.name}</span>
          </Button>
        </div>
      </div>
    </li>
  );
}

function Results({ answers, onRestart }: { answers: QuizAnswers; onRestart: () => void }) {
  const { products, addOns, content, storeId } = useStorefront();
  const ui = useStorefrontUi();
  const hasItems = useCartLines(storeId).length > 0;
  const suggestions = useMemo(
    () => recommend(answers, products, addOns),
    [answers, products, addOns],
  );
  const matches = countMatches(answers, products);

  const showInCatalog = () => {
    ui.resetFilters();
    ui.setOccasion(answers.occasion);
    ui.setBudget(budgetRanges[answers.budget]);
    ui.setQuizOpen(false);
    // Wait for the dialog to give the page back before scrolling it.
    window.requestAnimationFrame(scrollToCatalog);
  };

  const summary = quizQuestions
    .map((question) => answerLabel(question.key, answers[question.key]))
    .join(". ");

  return (
    <>
      <ul aria-label="Suas respostas" className="flex flex-wrap gap-1.5">
        {quizQuestions.map((question) => (
          <li
            key={question.key}
            className="rounded-full bg-surface-sunken px-2.5 py-1 text-caption text-text-muted"
          >
            {answerLabel(question.key, answers[question.key])}
          </li>
        ))}
      </ul>
      {suggestions.length === 0 ? (
        <p className="rounded-md border border-dashed border-border-strong p-6 text-center text-text-muted">
          Não encontramos um presente para essas respostas. Fale com a gente que montamos um sob
          medida.
        </p>
      ) : (
        <ul className="flex flex-col gap-4 pt-1">
          {suggestions.map((suggestion, index) => (
            <SuggestionCard
              key={suggestion.product.id}
              suggestion={suggestion}
              best={index === 0}
            />
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        {matches > 0 ? (
          <Button variant="outline" size="sm" onClick={showInCatalog}>
            {matches === 1
              ? "Ver a opção no catálogo"
              : `Ver todas as ${matches} opções no catálogo`}
          </Button>
        ) : null}
        {hasItems ? (
          <Button size="sm" onClick={() => ui.setCartOpen(true)}>
            Ver cesta
          </Button>
        ) : null}
        <a
          href={whatsappLink(
            content.contact.whatsapp,
            `Olá! Fiz o quiz do site e quero ajuda para escolher. ${summary}.`,
          )}
          target="_blank"
          rel="noopener"
          className={buttonVariants({ variant: "whatsapp", size: "sm" })}
        >
          <WhatsAppIcon />
          Falar com a florista
        </a>
        <Button variant="ghost" size="sm" onClick={onRestart} className="ml-auto">
          <RotateCcw aria-hidden />
          Refazer
        </Button>
      </div>
    </>
  );
}

/** Four questions that end in gifts picked for the occasion, the person and the budget. */
export function QuizDialog() {
  const open = useStorefrontUi((state) => state.quizOpen);
  const setOpen = useStorefrontUi((state) => state.setQuizOpen);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});

  const restart = () => {
    setStep(0);
    setAnswers({});
  };
  const question = quizQuestions[step];
  const complete = (value: Partial<QuizAnswers>): value is QuizAnswers =>
    quizQuestions.every((item) => value[item.key] !== undefined);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) restart();
      }}
    >
      {question ? (
        <DialogContent
          title={question.title}
          description={`Pergunta ${step + 1} de ${quizQuestions.length}. Toque em uma opção para seguir.`}
          className="max-w-(--c-quiz-width)"
          onCloseAutoFocus={returnFocus}
        >
          <Progress step={step} />
          <div key={question.key} className="grid animate-fade-in gap-2 sm:grid-cols-2">
            {question.options.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={answers[question.key] === option.value}
                onClick={() => {
                  setAnswers((current) => ({ ...current, [question.key]: option.value }));
                  setStep(step + 1);
                }}
                className="flex items-center gap-3 rounded-md border border-border-strong bg-surface px-4 py-3 text-left font-medium focus-ring transition-colors duration-fast hover:border-accent-text hover:bg-accent-subtle aria-pressed:border-accent-text aria-pressed:bg-accent-subtle"
              >
                <span aria-hidden className="text-heading">
                  {option.emoji}
                </span>
                {option.label}
              </button>
            ))}
          </div>
          {step > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep(step - 1)}
              className="self-start"
            >
              <ArrowLeft aria-hidden />
              Voltar
            </Button>
          ) : null}
        </DialogContent>
      ) : complete(answers) ? (
        <DialogContent
          title="Separamos estes presentes para você"
          description="Nossa sugestão, pela ocasião, pela pessoa e pelo orçamento."
          className="max-w-(--c-quiz-width)"
          onCloseAutoFocus={returnFocus}
        >
          <Progress step={quizQuestions.length} />
          <Results answers={answers} onRestart={restart} />
        </DialogContent>
      ) : null}
    </Dialog>
  );
}
