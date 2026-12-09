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

import { DrawnFlower } from "./drawn-flower";
import type { SiteVariant } from "./site-options";
import { useHeroImages, useSiteVariant } from "./site-store";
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

type Look = Exclude<SiteVariant<"hero">, "carousel">;

/** What changes from one banner to another: frame, photo and type. */
const looks: Record<
  Look,
  {
    frame: string;
    photo: string;
    copy: string;
    heading: string;
    lead: string;
    action: string;
    /** The photo's shape on small screens and beside the text. */
    ratio?: string;
    /** Text centred, as on a film poster. */
    center?: boolean;
  }
> = {
  stall: {
    frame: "rounded-xl bg-brand p-2 text-on-brand lg:p-3",
    photo: "overflow-hidden rounded-lg lg:col-span-3",
    copy: "lg:col-span-2",
    heading: "text-on-brand",
    lead: "text-on-brand",
    action: buttonVariants({ variant: "secondary", size: "lg" }),
  },
  photo: {
    frame: "rounded-xl bg-surface-sunken",
    photo: "m-3 overflow-hidden rounded-lg lg:col-span-2 lg:m-10 lg:rounded-t-full",
    copy: "lg:col-span-3",
    heading: "text-brand-text",
    lead: "text-text-muted",
    action: buttonVariants({ size: "lg" }),
  },
  magazine: {
    frame: "border-y border-text bg-bg",
    photo: "lg:col-span-2",
    copy: "lg:col-span-3",
    heading: "text-text lg:text-display",
    lead: "text-text-muted",
    action: buttonVariants({ size: "lg" }),
  },
  dark: {
    frame: "rounded-xl bg-bg text-text scheme-dark",
    photo: "m-3 overflow-hidden rounded-lg lg:col-span-2 lg:m-8",
    copy: "lg:col-span-3",
    heading: "text-text",
    lead: "text-text-muted",
    action: buttonVariants({ size: "lg" }),
  },
  postcard: {
    frame: "rounded-xl bg-surface-sunken",
    photo:
      "m-5 rotate-(--c-postcard-tilt) border-(length:--c-postcard-border) border-surface bg-surface shadow-lg transition-[rotate,scale] duration-slower ease-soft hover:rotate-0 lg:col-span-2 lg:m-12",
    copy: "lg:col-span-3 lg:my-10 lg:border-r-2 lg:border-dashed lg:border-border-strong",
    heading: "text-brand-text",
    lead: "text-text-muted",
    action: buttonVariants({ size: "lg" }),
  },
  garden: {
    frame: "rounded-xl bg-brand-subtle",
    photo:
      "mx-auto my-8 w-3/4 overflow-hidden rounded-full shadow-lg ring-8 ring-surface lg:col-span-2 lg:m-12 lg:w-auto lg:self-center",
    ratio: "aspect-square",
    copy: "lg:col-span-3",
    heading: "text-brand-text",
    lead: "text-text-muted",
    action: buttonVariants({ size: "lg" }),
  },
  cinema: {
    frame: "rounded-xl bg-bg text-text scheme-dark",
    photo: "",
    copy: "",
    heading: "text-text lg:text-display",
    lead: "text-text-muted",
    action: buttonVariants({ size: "lg" }),
    center: true,
  },
};

/** Flowers drawn around the Jardim desenhado banner, each swaying on its own beat. */
const gardenFlowers = [
  "top-4 right-6 size-14 lg:right-2/5",
  "bottom-6 left-4 size-10 hidden lg:block",
  "top-1/3 right-2 size-9",
  "bottom-4 right-1/3 size-16 hidden lg:block",
  "top-6 left-1/2 size-8 hidden lg:block",
];

function SlideCopy({
  slide,
  active,
  first,
  look,
}: {
  slide: HeroSlide;
  active: boolean;
  first: boolean;
  look?: Look;
}) {
  const { content } = useStorefront();
  const setCategory = useStorefrontUi((state) => state.setCategory);
  const Heading = first ? "h1" : "h2";
  const style = look ? looks[look] : null;

  return (
    <div
      inert={!active}
      className={cn(
        "col-start-1 row-start-1 transition-[opacity,translate] duration-slower ease-soft",
        active ? "opacity-100" : "translate-y-3 opacity-0",
        style?.center && "text-center",
      )}
    >
      <Heading
        id={first ? "destaque-titulo" : undefined}
        className={cn("font-heading text-hero text-balance", style?.heading ?? "text-brand-text")}
      >
        {slide.title}
      </Heading>
      <p
        className={cn(
          "mt-4 max-w-(--c-hero-lead-width) text-body lg:text-subheading",
          style?.lead ?? "text-text-muted",
          style?.center && "mx-auto",
        )}
      >
        {slide.text}
      </p>
      <div className={cn("mt-6 flex flex-wrap gap-3", style?.center && "justify-center")}>
        <a
          href={`#${CATALOG_ID}`}
          onClick={(event) => {
            event.preventDefault();
            setCategory(slide.action.categoryId ?? null);
            scrollToCatalog();
          }}
          className={style?.action ?? buttonVariants({ size: "lg" })}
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

type Autoplay = ReturnType<typeof useAutoplay>;

/** The slides' photos, one over the other, with the shop's own where it changed them. */
function Photos({
  slides,
  index,
  drift,
}: {
  slides: HeroSlide[];
  index: number;
  /** The showing photo slowly comes closer while it stays. */
  drift?: boolean;
}) {
  const { storeId } = useStorefront();
  const own = useHeroImages(storeId);

  return slides.map((slide, position) => {
    const src = own[slide.id] ?? slide.image.src;
    return (
      <Image
        key={slide.id}
        src={src}
        alt={position === index ? slide.image.alt : ""}
        fill
        priority={position === 0}
        // A photo the shop just chose is still inside the page, not on a server.
        unoptimized={src.startsWith("data:")}
        sizes="(max-width: 1024px) 100vw, 1240px"
        style={
          {
            "--focus-narrow": own[slide.id] ? "center" : slide.focus.narrow,
            "--focus-wide": own[slide.id] ? "center" : slide.focus.wide,
          } as CSSProperties
        }
        className={cn(
          "object-cover object-(--focus-narrow) transition-[opacity,scale] ease-soft lg:object-(--focus-wide)",
          "duration-slower motion-reduce:transition-none",
          position === index ? "opacity-100" : "scale-105 opacity-0",
          drift && position === index && "animate-ken-burns",
        )}
      />
    );
  });
}

function Controls({ slides, autoplay }: { slides: HeroSlide[]; autoplay: Autoplay }) {
  const { index, go, playing } = autoplay;
  if (slides.length < 2) return null;

  return (
    <div className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-bg/90 px-2 py-1 text-text shadow-md backdrop-blur-sm lg:right-5 lg:bottom-5 lg:p-1">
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
  );
}

function Slides({
  slides,
  autoplay,
  look,
}: {
  slides: HeroSlide[];
  autoplay: Autoplay;
  look?: Look;
}) {
  return (
    <div className="grid" aria-live={autoplay.playing ? "off" : "polite"}>
      {slides.map((slide, position) => (
        <div
          key={slide.id}
          role="group"
          aria-roledescription="slide"
          aria-label={`${position + 1} de ${slides.length}: ${slide.label}`}
          className="col-start-1 row-start-1 grid"
        >
          <SlideCopy
            slide={slide}
            active={position === autoplay.index}
            first={position === 0}
            look={look}
          />
        </div>
      ))}
    </div>
  );
}

/** The postmark lands once the copy has settled. */
const postmarkDelay = { "--c-stagger-index": 6 } as CSSProperties;

/** The stamp and the postmark of the Cartão-postal banner. */
function PostcardMarks({ name, today }: { name: string; today: boolean }) {
  return (
    <span aria-hidden>
      <span className="absolute top-3 right-3 flex size-(--c-stamp-size) rotate-3 items-center justify-center rounded-sm border-2 border-dashed border-brand bg-surface font-heading text-title text-brand-text shadow-sm">
        {name.charAt(0)}
      </span>
      <span
        className="absolute top-4 left-4 flex size-(--c-stamp-size) reveal-stamp flex-col items-center justify-center rounded-full border-2 border-brand-text/70 bg-surface/60 text-center text-caption font-bold text-brand-text/80 uppercase"
        style={postmarkDelay}
      >
        {today ? "Chega hoje" : "Entrega cedo"}
      </span>
    </span>
  );
}

/** Banner with the store's highlights, in the look the shop chose. */
export function HeroCarousel() {
  const { storeId, content, delivery, storeName } = useStorefront();
  const variant = useSiteVariant(storeId, "hero");
  const slides = content.hero;
  const autoplay = useAutoplay(slides.length);
  const { root, index, go, setHeld } = autoplay;
  const now = useNow();
  const swipeStart = useRef<number | null>(null);

  const today = now ? sameDayWindow(now, delivery).today : true;
  const open = now ? openStatus(now, content.openingHours).open : false;
  const look = variant === "carousel" ? undefined : variant;
  const style = look ? looks[look] : null;
  const quiet = style?.lead ?? "text-text-muted";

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
  const swipe = {
    onPointerDown,
    onPointerUp,
    onPointerCancel: () => (swipeStart.current = null),
  };

  const place = (
    <p
      className={cn(
        "mb-4 flex items-center gap-2 text-body-sm",
        quiet,
        style?.center && "justify-center",
      )}
    >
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
  );
  const strong = cn("font-semibold", look === "stall" ? "" : "text-text");
  const facts = (
    <ul
      className={cn(
        "mt-6 flex flex-wrap gap-x-6 gap-y-2 text-body-sm",
        quiet,
        look === "magazine" && "border-t border-text pt-4",
        style?.center && "justify-center",
      )}
    >
      <li className="flex items-center gap-2">
        <Truck className={cn("size-4", look === "stall" ? "" : "text-brand-text")} aria-hidden />
        <span>
          <strong className={strong}>{today ? "Chega hoje" : "Chega amanhã cedo"}</strong>{" "}
          {content.deliveryArea}
        </span>
      </li>
      <li className="flex items-center gap-1.5">
        <Star className="size-4 fill-rating text-rating" aria-hidden />
        <span>
          <strong className={strong}>{score.format(content.reviewsSummary.score)}</strong> no Google
        </span>
      </li>
    </ul>
  );
  const group = {
    ref: root,
    role: "group",
    "aria-roledescription": "carrossel",
    "aria-label": `Destaques de ${storeName}`,
    onMouseEnter: () => setHeld(true),
    onMouseLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: () => setHeld(false),
  };

  if (look === "cinema" && style) {
    return (
      <section aria-labelledby="destaque-titulo">
        <div
          {...group}
          data-theme-scope=""
          className={cn(
            "relative grid min-h-(--c-hero-min-height) place-items-center overflow-hidden",
            style.frame,
          )}
        >
          <div {...swipe} className="absolute inset-0 touch-pan-y">
            <Photos slides={slides} index={index} drift />
            <div
              aria-hidden
              className="absolute inset-0 bg-linear-to-t from-bg via-bg/75 to-bg/35"
            />
            <Controls slides={slides} autoplay={autoplay} />
          </div>
          <div className="relative mx-auto flex max-w-prose flex-col px-5 pt-16 pb-20 motion-safe:animate-rise-in lg:py-20">
            {place}
            <Slides slides={slides} autoplay={autoplay} look={look} />
            {facts}
          </div>
        </div>
      </section>
    );
  }

  if (look && style) {
    return (
      <section aria-labelledby="destaque-titulo" data-reveal="shown">
        <div
          {...group}
          // The dark look recomputes the colour tokens for itself, whatever the page's mode.
          data-theme-scope={look === "dark" ? "" : undefined}
          className={cn(
            "relative overflow-hidden lg:grid lg:min-h-(--c-hero-min-height) lg:grid-cols-5 lg:items-stretch",
            style.frame,
          )}
        >
          {look === "garden"
            ? gardenFlowers.map((place, position) => (
                <DrawnFlower
                  key={place}
                  index={position}
                  tone={position % 2 ? "accent" : "brand"}
                  className={cn("absolute animate-sway", place)}
                />
              ))
            : null}
          <div
            {...swipe}
            className={cn(
              "relative touch-pan-y lg:order-2",
              style.ratio ?? "aspect-4/3 sm:aspect-2/1 lg:aspect-auto",
              style.photo,
            )}
          >
            <Photos slides={slides} index={index} />
            {look === "postcard" ? <PostcardMarks name={storeName} today={today} /> : null}
            {look === "garden" ? null : <Controls slides={slides} autoplay={autoplay} />}
          </div>
          {/* The round photo would cut the controls, so they sit on the frame. */}
          {look === "garden" ? <Controls slides={slides} autoplay={autoplay} /> : null}
          <div className={cn("flex flex-col justify-center p-5 pb-7 sm:p-7 lg:p-12", style.copy)}>
            {place}
            <Slides slides={slides} autoplay={autoplay} look={look} />
            {facts}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="destaque-titulo">
      <div
        {...group}
        className="relative overflow-hidden rounded-xl bg-surface-sunken lg:flex lg:min-h-(--c-hero-min-height) lg:items-center"
      >
        <div
          {...swipe}
          className="relative aspect-4/3 touch-pan-y sm:aspect-2/1 lg:absolute lg:inset-0 lg:aspect-auto"
        >
          <Photos slides={slides} index={index} />
          <div
            aria-hidden
            className="absolute inset-0 hidden bg-linear-to-r from-surface-sunken via-surface-sunken/90 via-40% to-transparent to-66% lg:block"
          />
          <Controls slides={slides} autoplay={autoplay} />
        </div>

        <div className="relative p-5 pb-7 sm:p-7 lg:w-(--c-hero-copy-width) lg:p-14">
          {place}
          <Slides slides={slides} autoplay={autoplay} />
          {facts}
        </div>
      </div>
    </section>
  );
}
