"use client";

import { ChevronLeft, ChevronRight, Star, Truck } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

import { buttonVariants } from "@/design-system/components/button";
import { WhatsAppIcon } from "@/design-system/components/icons";
import type { HeroSlide } from "@/data/schemas/storefront";
import { cn } from "@/lib/cn";
import { openStatus, sameDayWindow } from "@/lib/store-hours";
import { useNow } from "@/lib/use-now";
import { whatsappLink } from "@/lib/whatsapp";

import { useStorefront } from "./storefront-provider";
import { CATALOG_ID, scrollToCatalog, useStorefrontUi } from "./storefront-ui-store";

/** Horizontal distance a finger must travel for a swipe to change the slide. */
const SWIPE_DISTANCE = 40;
const score = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1 });

/** Reads how long each slide stays from the design token, so CSS and script agree. */
function slideInterval(element: HTMLElement): number {
  const value = getComputedStyle(element).getPropertyValue("--c-hero-interval").trim();
  const amount = Number.parseFloat(value);
  if (Number.isNaN(amount)) return 0;
  return value.endsWith("ms") ? amount : amount * 1000;
}

function useAutoplay(count: number) {
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [allowed, setAllowed] = useState(false);

  // Autoplay only for visitors who accept motion, and only while the tab is visible.
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAllowed(!motion.matches && !document.hidden);
    update();
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const playing = allowed && !held && count > 1;

  useEffect(() => {
    if (!playing || !root.current) return;
    const timer = window.setTimeout(
      () => setIndex((current) => (current + 1) % count),
      slideInterval(root.current),
    );
    return () => window.clearTimeout(timer);
  }, [playing, index, count]);

  const go = (next: number) => setIndex(((next % count) + count) % count);
  return { root, index, go, playing, setHeld };
}

function SlideCopy({
  slide,
  active,
  first,
}: {
  slide: HeroSlide;
  active: boolean;
  first: boolean;
}) {
  const { content } = useStorefront();
  const setCategory = useStorefrontUi((state) => state.setCategory);
  const Heading = first ? "h1" : "h2";

  return (
    <div
      inert={!active}
      className={cn(
        "col-start-1 row-start-1 transition-[opacity,translate] duration-slower ease-soft",
        active ? "opacity-100" : "translate-y-3 opacity-0",
      )}
    >
      <Heading
        id={first ? "destaque-titulo" : undefined}
        className="font-heading text-hero text-balance text-brand-text"
      >
        {slide.title}
      </Heading>
      <p className="mt-4 max-w-(--c-hero-lead-width) text-body text-text-muted lg:text-subheading">
        {slide.text}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={`#${CATALOG_ID}`}
          onClick={(event) => {
            event.preventDefault();
            setCategory(slide.action.categoryId ?? null);
            scrollToCatalog();
          }}
          className={buttonVariants({ size: "lg" })}
        >
          {slide.action.label}
        </a>
        <a
          href={whatsappLink(content.contact.whatsapp, slide.whatsappMessage)}
          target="_blank"
          rel="noopener"
          className={buttonVariants({ variant: "whatsapp", size: "lg" })}
        >
          <WhatsAppIcon />
          Pedir pelo WhatsApp
        </a>
      </div>
    </div>
  );
}

/** Banner with the store's highlights: big photo, headline and the two main actions. */
export function HeroCarousel() {
  const { content, delivery, storeName } = useStorefront();
  const slides = content.hero;
  const { root, index, go, playing, setHeld } = useAutoplay(slides.length);
  const now = useNow();
  const swipeStart = useRef<number | null>(null);

  const today = now ? sameDayWindow(now, delivery).today : true;
  const open = now ? openStatus(now, content.openingHours).open : false;

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse") return;
    swipeStart.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) > SWIPE_DISTANCE) go(index + (distance < 0 ? 1 : -1));
  };

  return (
    <section aria-labelledby="destaque-titulo">
      <div
        ref={root}
        role="group"
        aria-roledescription="carrossel"
        aria-label={`Destaques de ${storeName}`}
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
        className="relative overflow-hidden rounded-xl bg-surface-sunken lg:flex lg:min-h-(--c-hero-min-height) lg:items-center"
      >
        <div
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipeStart.current = null)}
          className="relative aspect-4/3 touch-pan-y sm:aspect-2/1 lg:absolute lg:inset-0 lg:aspect-auto"
        >
          {slides.map((slide, position) => (
            <Image
              key={slide.id}
              src={slide.image.src}
              alt={position === index ? slide.image.alt : ""}
              fill
              priority={position === 0}
              sizes="(max-width: 1024px) 100vw, 1240px"
              style={
                {
                  "--focus-narrow": slide.focus.narrow,
                  "--focus-wide": slide.focus.wide,
                } as CSSProperties
              }
              className={cn(
                "object-cover object-(--focus-narrow) transition-[opacity,scale] ease-soft lg:object-(--focus-wide)",
                "duration-slower motion-reduce:transition-none",
                position === index ? "opacity-100" : "scale-105 opacity-0",
              )}
            />
          ))}
          <div
            aria-hidden
            className="absolute inset-0 hidden bg-linear-to-r from-surface-sunken via-surface-sunken/90 via-40% to-transparent to-66% lg:block"
          />

          {slides.length > 1 ? (
            <div className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-bg/90 px-2 py-1 shadow-md backdrop-blur-sm lg:right-5 lg:bottom-5 lg:p-1">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Destaque anterior"
                className="hidden size-9 items-center justify-center rounded-full text-text focus-ring transition-colors duration-base hover:bg-surface-sunken lg:flex"
              >
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <div className="flex gap-1.5 px-1">
                {slides.map((slide, position) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => go(position)}
                    aria-label={`Mostrar ${slide.label}`}
                    aria-current={position === index ? "true" : undefined}
                    className="group flex h-6 w-5 items-center rounded-sm focus-ring lg:w-6"
                  >
                    <span className="relative block h-1 w-full overflow-hidden rounded-full bg-brand-text/20">
                      {position === index ? (
                        <span
                          key={`${index}-${playing}`}
                          className={cn(
                            "absolute inset-0 origin-left bg-brand-text",
                            playing && "animate-progress",
                          )}
                        />
                      ) : null}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="Próximo destaque"
                className="hidden size-9 items-center justify-center rounded-full text-text focus-ring transition-colors duration-base hover:bg-surface-sunken lg:flex"
              >
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
          ) : null}
        </div>

        <div className="relative p-5 pb-7 sm:p-7 lg:w-(--c-hero-copy-width) lg:p-14">
          <p className="mb-4 flex items-center gap-2 text-body-sm text-text-muted">
            <span
              aria-hidden
              className={cn(
                "size-2 shrink-0 rounded-full",
                open ? "bg-success ring-4 ring-success/15" : "bg-border-strong",
              )}
            />
            {content.contact.district}, {content.contact.cityLine.split(",")[1]?.trim()}
            <span className="sr-only">{open ? ", loja aberta agora" : ""}</span>
          </p>
          <div className="grid" aria-live={playing ? "off" : "polite"}>
            {slides.map((slide, position) => (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${position + 1} de ${slides.length}: ${slide.label}`}
                className="col-start-1 row-start-1 grid"
              >
                <SlideCopy slide={slide} active={position === index} first={position === 0} />
              </div>
            ))}
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-body-sm text-text-muted">
            <li className="flex items-center gap-2">
              <Truck className="size-4 text-brand-text" aria-hidden />
              <span>
                <strong className="font-semibold text-text">
                  {today ? "Chega hoje" : "Chega amanhã cedo"}
                </strong>{" "}
                {content.deliveryArea}
              </span>
            </li>
            <li className="flex items-center gap-1.5">
              <Star className="size-4 fill-rating text-rating" aria-hidden />
              <span>
                <strong className="font-semibold text-text">
                  {score.format(content.reviewsSummary.score)}
                </strong>{" "}
                no Google
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
