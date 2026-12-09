"use client";

import { Camera, Clock, CreditCard, Gift, PenLine, ShieldCheck, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";

import type { PerkIcon, StorefrontImage } from "@/data/schemas/storefront";
import { cn } from "@/lib/cn";

import { useStorefront } from "./storefront-provider";
import { useStorefrontUi } from "./storefront-ui-store";

const perkIcons: Record<PerkIcon, LucideIcon> = {
  camera: Camera,
  pen: PenLine,
  card: CreditCard,
  shield: ShieldCheck,
  truck: Truck,
  clock: Clock,
  gift: Gift,
};

const fanPosition = [
  "left-0 -rotate-10 translate-y-1.5 group-hover:-translate-x-1.5 group-hover:-rotate-14",
  "left-1/4 -rotate-1",
  "left-1/2 rotate-9 translate-y-1.5 group-hover:translate-x-1.5 group-hover:rotate-13",
];

/** Three photos held like cards in a hand. */
export function PhotoFan({ images, className }: { images: StorefrontImage[]; className?: string }) {
  return (
    <div aria-hidden className={cn("relative h-20 w-28 shrink-0", className)}>
      {images.map((image, index) => (
        <span
          key={image.src}
          className={cn(
            "absolute top-0 block h-18 w-14 overflow-hidden rounded-md border-2 border-surface shadow-md transition-transform duration-slow ease-soft",
            fanPosition[index],
            index === 1 && "isolate",
          )}
        >
          <Image src={image.src} alt="" fill sizes="56px" className="object-cover" />
        </span>
      ))}
    </div>
  );
}

/** Invitation to the gift quiz, in the accent colour. */
export function QuizTeaser() {
  const { content } = useStorefront();
  const setQuizOpen = useStorefrontUi((state) => state.setQuizOpen);
  const { title, text, action, images } = content.quizTeaser;

  return (
    <section
      aria-labelledby="quiz-titulo"
      className="group flex flex-col gap-4 rounded-xl bg-accent-solid p-5 text-on-accent-solid shadow-lg md:flex-row md:items-center md:px-6 md:py-4"
    >
      <PhotoFan images={images} />
      <div className="min-w-0 flex-1">
        <h2 id="quiz-titulo" className="font-heading text-callout">
          {title}
        </h2>
        <p className="mt-1 text-body-sm">{text}</p>
      </div>
      <button
        type="button"
        onClick={() => setQuizOpen(true)}
        className="relative flex h-(--c-control-height-lg) shrink-0 items-center justify-center rounded-pill bg-surface px-5 text-body-sm font-semibold whitespace-nowrap text-accent-text shadow-md focus-ring transition-colors duration-base after:pointer-events-none after:absolute after:-inset-1 after:animate-ring after:rounded-pill after:border-2 after:border-surface/60 hover:bg-bg motion-reduce:after:hidden"
      >
        {action}
      </button>
    </section>
  );
}

/** Four short reasons to buy here. */
export function Perks() {
  const { content } = useStorefront();
  return (
    <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {content.perks.map((perk) => {
        const Icon = perkIcons[perk.icon];
        return (
          <li
            key={perk.title}
            className="grid grid-cols-[auto_1fr] gap-x-2.5 rounded-md border border-border bg-surface px-3.5 py-3 text-body-sm text-text-muted"
          >
            <Icon className="row-span-2 mt-0.5 size-5 text-accent-text" aria-hidden />
            <strong className="font-semibold text-text">{perk.title}</strong>
            <span className="text-caption">{perk.text}</span>
          </li>
        );
      })}
    </ul>
  );
}
