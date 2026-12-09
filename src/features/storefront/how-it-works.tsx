"use client";

import Image from "next/image";

import type { StorefrontContent } from "@/data/schemas/storefront";
import { cn } from "@/lib/cn";

import { Reveal } from "./reveal";
import { useSiteVariant } from "./site-store";
import { useStorefront } from "./storefront-provider";

type Step = StorefrontContent["howItWorks"]["steps"][number];

const bubble = "rounded-md px-3 py-2 text-body-sm shadow-sm";

function Time({ children }: { children: string | undefined }) {
  return <span className="mt-0.5 block text-right text-caption text-text-muted">{children}</span>;
}

function StepVisual({
  step,
  number,
  storeName,
  avatar,
}: {
  step: Step;
  number: number;
  storeName: string;
  avatar: StorefrontContent["florist"]["avatar"];
}) {
  return (
    <div className="relative flex h-(--c-step-photo-height) flex-col justify-end overflow-hidden rounded-lg bg-surface">
      {step.image ? (
        <Image
          src={step.image.src}
          alt={step.image.alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover"
        />
      ) : null}
      {step.chat ? (
        <>
          <p className="absolute inset-x-0 top-0 flex items-center gap-3 bg-whatsapp py-2.5 pr-4 pl-14 text-on-whatsapp">
            <span className="relative size-8 shrink-0 overflow-hidden rounded-full">
              <Image src={avatar.src} alt="" fill sizes="32px" className="object-cover" />
            </span>
            <span className="flex min-w-0 flex-col">
              <strong className="truncate text-body-sm font-semibold">{storeName}</strong>
              <span className="text-caption">online</span>
            </span>
          </p>
          <ul className="relative flex flex-col gap-2 p-3">
            {step.chat.map((message) => (
              <li
                key={message.time}
                className={cn(
                  bubble,
                  message.from === "customer"
                    ? "ml-8 bg-whatsapp-subtle"
                    : "mr-8 bg-surface-raised",
                )}
              >
                <span className="sr-only">
                  {message.from === "customer" ? "Cliente: " : "Loja: "}
                </span>
                {message.text}
                <Time>{message.time}</Time>
              </li>
            ))}
          </ul>
        </>
      ) : step.note.text ? (
        <p className={cn(bubble, "relative m-3 bg-surface-raised whitespace-pre-line")}>
          {step.note.heading ? (
            <strong className="block text-caption font-bold text-whatsapp-text">
              {step.note.heading}
            </strong>
          ) : null}
          {step.note.text}
          {step.note.time ? <Time>{step.note.time}</Time> : null}
        </p>
      ) : null}
      <span
        aria-hidden
        className="absolute top-3 left-3 flex size-8 items-center justify-center rounded-pill bg-surface-raised font-heading text-subheading shadow-md"
      >
        {number}
      </span>
    </div>
  );
}

type Props = { content: StorefrontContent; storeName: string };

/** The short line that stands for a step when there is no room for its photo. */
const noteOf = (step: Step) => step.note.text || step.chat?.at(-1)?.text || "";

function Heading({ content, plain }: { content: StorefrontContent; plain?: boolean }) {
  const { howItWorks, florist } = content;
  return (
    <Reveal className="flex items-center gap-4 lg:gap-6">
      {plain ? null : (
        <span className="relative hidden size-16 shrink-0 overflow-hidden rounded-full border-2 border-surface shadow-md sm:block">
          <Image
            src={florist.avatar.src}
            alt={florist.avatar.alt}
            fill
            sizes="64px"
            className="object-cover"
          />
        </span>
      )}
      <div className="max-w-prose">
        <h2 id="como-funciona" className="font-heading text-section text-balance">
          {howItWorks.title}
        </h2>
        <p className="mt-2 text-text-muted">{howItWorks.text}</p>
      </div>
    </Reveal>
  );
}

const blockColors = [
  "bg-brand text-on-brand",
  "bg-accent-solid text-on-accent-solid",
  "bg-text text-bg",
  "bg-brand-subtle text-brand-text",
];

/** One block of solid colour per step, with the number very large. */
function BlockSteps({ content }: Props) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {content.howItWorks.steps.map((step, index) => (
        <li key={step.title} className="flex">
          <Reveal
            className={cn(
              "flex w-full flex-col gap-3 rounded-lg p-5",
              blockColors[index % blockColors.length],
            )}
          >
            <span aria-hidden className="self-end font-heading text-hero font-semibold">
              {index + 1}
            </span>
            {noteOf(step) ? (
              <p className={cn(bubble, "-rotate-1 bg-surface-raised text-text")}>{noteOf(step)}</p>
            ) : null}
            <h3 className="mt-auto pt-2 font-heading text-heading">
              <span className="sr-only">Passo {index + 1}: </span>
              {step.title}
            </h3>
            <p className="text-body-sm">{step.text}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

/** The steps joined by a dashed line, from the order to the door. */
function TimelineSteps({ content }: Props) {
  return (
    <ol className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {content.howItWorks.steps.map((step, index) => (
        <li key={step.title}>
          <Reveal className="flex flex-col gap-3">
            <div aria-hidden className="flex items-center gap-2">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-accent-solid font-heading text-subheading font-semibold text-on-accent-solid">
                {index + 1}
              </span>
              <span className="flex-1 border-t-2 border-dashed border-border-strong" />
            </div>
            {noteOf(step) ? (
              <div className="rounded-lg bg-brand-subtle p-4">
                <p className={cn(bubble, "bg-surface-raised")}>{noteOf(step)}</p>
              </div>
            ) : null}
            <h3 className="font-heading text-heading">
              <span className="sr-only">Passo {index + 1}: </span>
              {step.title}
            </h3>
            <p className="text-body-sm text-text-muted">{step.text}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

/** The order told in steps, in the look the shop chose. */
export function HowItWorks(props: Props) {
  const { storeId } = useStorefront();
  const variant = useSiteVariant(storeId, "howItWorks");
  const { content, storeName } = props;
  const { howItWorks, florist } = content;

  return (
    <section aria-labelledby="como-funciona" className="bg-surface-sunken py-14 lg:py-20">
      <div className="mx-auto flex w-full max-w-content flex-col gap-8 px-4 sm:px-6 lg:gap-12 lg:px-8">
        <Heading content={content} plain={variant !== "chat"} />
        {variant === "blocks" ? (
          <BlockSteps {...props} />
        ) : variant === "timeline" ? (
          <TimelineSteps {...props} />
        ) : (
          <ol className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorks.steps.map((step, index) => (
              <li key={step.title}>
                <Reveal>
                  <StepVisual
                    step={step}
                    number={index + 1}
                    storeName={storeName}
                    avatar={florist.avatar}
                  />
                  <h3 className="mt-4 font-heading text-heading">
                    <span className="sr-only">Passo {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-body-sm text-text-muted">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
