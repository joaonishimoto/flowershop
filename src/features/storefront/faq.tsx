"use client";

import { Clock, Minus, Plus, Star } from "lucide-react";
import Image from "next/image";
import { Accordion, Tabs } from "radix-ui";

import { buttonVariants } from "@/design-system/components/button";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { formatScore } from "@/design-system/components/rating";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";
import { openStatus } from "@/lib/store-hours";
import { useNow } from "@/lib/use-now";
import { whatsappLink } from "@/lib/whatsapp";

import { Reveal } from "./reveal";
import { useSiteVariant } from "./site-store";
import { useStorefront } from "./storefront-provider";
import { FAQ_ID } from "./storefront-ui-store";

/** "Online agora" while the shop is open, otherwise when it opens again. */
export function useShopStatus(): { open: boolean; label: string } | null {
  const { content } = useStorefront();
  const now = useNow();
  if (!now) return null;
  const status = openStatus(now, content.openingHours);
  if (status.open) return { open: true, label: "Online agora" };
  return {
    open: false,
    label: status.opensAt === undefined ? "Fechado" : `Volta às ${status.opensAt}h`,
  };
}

function FloristCard() {
  const { content } = useStorefront();
  const { florist, faq, reviewsSummary, contact } = content;
  const status = useShopStatus();

  return (
    <aside
      aria-label={`Fale com ${florist.name}`}
      className="overflow-hidden rounded-lg border border-border bg-surface lg:sticky lg:top-24 lg:self-start"
    >
      <div className="relative aspect-4/3 lg:aspect-7/8">
        <Image
          src={florist.portrait.src}
          alt={florist.portrait.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 340px"
          className="object-cover"
        />
        {status ? (
          <p className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-caption font-semibold shadow-md">
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-full",
                status.open ? "bg-whatsapp" : "bg-border-strong",
              )}
            />
            {status.label}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col p-5 lg:p-6">
        <h2 id="duvidas-titulo" className="font-heading text-title text-balance">
          {faq.title}
        </h2>
        <p className="mt-2 text-body-sm text-text-muted">{florist.intro}</p>
        <ul className="mt-3 flex flex-col gap-1.5 text-body-sm">
          <li className="flex items-start gap-2">
            <Clock className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden />
            {florist.replyTime}
          </li>
          <li className="flex items-start gap-2">
            <Star className="mt-0.5 size-4 shrink-0 fill-current text-rating" aria-hidden />
            {formatScore(reviewsSummary.score)} no Google, com{" "}
            {formatCount(reviewsSummary.count, "avaliação", "avaliações")}
          </li>
        </ul>
        <a
          href={whatsappLink(contact.whatsapp, "Olá! Tenho uma dúvida que não achei no site.")}
          target="_blank"
          rel="noopener"
          className={cn(buttonVariants({ variant: "whatsapp", size: "lg" }), "mt-5")}
        >
          <WhatsAppIcon />
          Perguntar para {florist.name}
        </a>
      </div>
    </aside>
  );
}

const sectionClassName =
  "mx-auto w-full max-w-content scroll-mt-(--c-header-height) px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20";

/** Every question in one plain list that opens one at a time, beside a block to ask the shop. */
function CounterFaq() {
  const { content } = useStorefront();
  const { faq, florist, contact } = content;
  const items = faq.topics.flatMap((topic) => topic.items);

  return (
    <section id={FAQ_ID} aria-labelledby="duvidas-titulo" className={sectionClassName}>
      <Reveal className="grid gap-4 lg:grid-cols-7 lg:gap-8">
        <aside className="flex flex-col items-start gap-3 rounded-lg bg-brand p-6 text-on-brand lg:col-span-2 lg:self-start">
          <span className="relative size-16 overflow-hidden rounded-md border-2 border-on-brand">
            <Image
              src={florist.avatar.src}
              alt={florist.avatar.alt}
              fill
              sizes="64px"
              className="object-cover"
            />
          </span>
          <h2 id="duvidas-titulo" className="font-heading text-title text-balance">
            {faq.title}
          </h2>
          <p className="text-body-sm">
            Não achou a sua? {florist.name} responde no WhatsApp. {florist.replyTime}
          </p>
          <a
            href={whatsappLink(contact.whatsapp, "Olá! Tenho uma dúvida que não achei no site.")}
            target="_blank"
            rel="noopener"
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "mt-1 self-stretch",
            )}
          >
            <WhatsAppIcon />
            Perguntar para {florist.name}
          </a>
        </aside>
        <Accordion.Root
          type="single"
          collapsible
          className="flex min-w-0 flex-col gap-2 lg:col-span-5"
        >
          {items.map((item) => (
            <Accordion.Item
              key={item.question}
              value={item.question}
              className="rounded-md border border-border bg-surface"
            >
              <Accordion.Header asChild>
                <h3>
                  <Accordion.Trigger className="group flex w-full items-center justify-between gap-3 rounded-md px-4 py-3.5 text-left font-semibold focus-ring">
                    {item.question}
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-surface-sunken">
                      <Plus className="size-4 group-data-[state=open]:hidden" aria-hidden />
                      <Minus className="hidden size-4 group-data-[state=open]:block" aria-hidden />
                    </span>
                  </Accordion.Trigger>
                </h3>
              </Accordion.Header>
              <Accordion.Content className="px-4 pb-4 text-text-muted motion-safe:animate-fade-in">
                {item.answer}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </Reveal>
    </section>
  );
}

/** Common questions, in the look the shop chose. */
export function Faq() {
  const { storeId, content } = useStorefront();
  const variant = useSiteVariant(storeId, "faq");
  if (!content.faq.topics[0]) return null;
  return variant === "counter" ? <CounterFaq /> : <FloristFaq />;
}

/** Common questions by subject, written as a short conversation with the florist. */
function FloristFaq() {
  const { content } = useStorefront();
  const { faq, florist } = content;
  const first = faq.topics[0];
  if (!first) return null;

  return (
    <section
      id={FAQ_ID}
      aria-labelledby="duvidas-titulo"
      className="mx-auto w-full max-w-content scroll-mt-(--c-header-height) px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20"
    >
      <Reveal className="grid gap-6 lg:grid-cols-7 lg:gap-12">
        <div className="lg:col-span-2">
          <FloristCard />
        </div>
        <Tabs.Root defaultValue={first.id} className="min-w-0 lg:col-span-5">
          <Tabs.List aria-label="Assuntos" className="flex flex-wrap gap-2">
            {faq.topics.map((topic) => (
              <Tabs.Trigger
                key={topic.id}
                value={topic.id}
                className="h-(--c-chip-height) rounded-full border border-border bg-surface px-4 text-body-sm font-medium whitespace-nowrap focus-ring transition-colors duration-base hover:border-border-strong data-[state=active]:border-brand data-[state=active]:bg-brand data-[state=active]:text-on-brand"
              >
                {topic.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {faq.topics.map((topic) => (
            <Tabs.Content key={topic.id} value={topic.id} className="pt-4 focus-ring">
              <Accordion.Root type="single" collapsible defaultValue={topic.items[0]?.question}>
                {topic.items.map((item) => (
                  <Accordion.Item
                    key={item.question}
                    value={item.question}
                    className="border-b border-border py-3.5"
                  >
                    <Accordion.Header asChild>
                      <h3 className="flex justify-end">
                        <Accordion.Trigger className="group flex items-center gap-3 rounded-lg rounded-br-sm bg-whatsapp-subtle px-4 py-2.5 text-left font-semibold focus-ring transition-opacity duration-base hover:opacity-85">
                          {item.question}
                          <Plus
                            className="size-4 shrink-0 group-data-[state=open]:hidden"
                            aria-hidden
                          />
                          <Minus
                            className="hidden size-4 shrink-0 group-data-[state=open]:block"
                            aria-hidden
                          />
                        </Accordion.Trigger>
                      </h3>
                    </Accordion.Header>
                    <Accordion.Content className="flex items-end gap-2.5 pt-3 pr-8 motion-safe:animate-fade-in">
                      <span className="relative size-8 shrink-0 overflow-hidden rounded-full">
                        <Image
                          src={florist.avatar.src}
                          alt=""
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </span>
                      <p className="rounded-lg rounded-bl-sm border border-border bg-surface px-4 py-3">
                        <span className="sr-only">{florist.name} responde: </span>
                        {item.answer}
                      </p>
                    </Accordion.Content>
                  </Accordion.Item>
                ))}
              </Accordion.Root>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </Reveal>
    </section>
  );
}
