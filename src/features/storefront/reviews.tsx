"use client";

import Image from "next/image";

import type { StorefrontContent, StorefrontReview } from "@/data/schemas/storefront";
import { formatScore, Stars } from "@/design-system/components/rating";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";

import { Reveal } from "./reveal";
import { useSiteVariant } from "./site-store";
import { useStorefront } from "./storefront-provider";

const wordmark = [
  ["G", "text-review-blue"],
  ["o", "text-review-red"],
  ["o", "text-review-yellow"],
  ["g", "text-review-blue"],
  ["l", "text-review-green"],
  ["e", "text-review-red"],
] as const;

const avatarColors = [
  "bg-review-green",
  "bg-brand",
  "bg-review-red",
  "bg-accent-solid",
  "bg-review-blue",
  "bg-text",
];

const mapsSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

function ReviewCard({ review, index }: { review: StorefrontReview; index: number }) {
  return (
    <article className="flex w-(--c-review-width) shrink-0 flex-col gap-3 self-start rounded-md border border-border bg-surface p-4 font-sans text-body-sm">
      <header className="flex items-center gap-3">
        <span
          aria-hidden
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-pill text-body font-medium text-text-inverse",
            avatarColors[index % avatarColors.length],
          )}
        >
          {review.author.charAt(0)}
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-body font-medium">{review.author}</h3>
          {review.meta ? (
            <p className="truncate text-caption text-text-muted">{review.meta}</p>
          ) : null}
        </div>
      </header>
      <p className="flex items-center gap-2 text-caption text-text-muted">
        <Stars value={review.stars} className="text-review-yellow" />
        <span className="sr-only">{review.stars} de 5 estrelas, </span>
        {review.when}
        {review.isNew ? (
          <span className="rounded-sm bg-info-subtle px-1.5 py-0.5 font-medium text-info">
            Novo
          </span>
        ) : null}
      </p>
      <p>{review.text}</p>
      {review.photos ? (
        <div className="flex gap-1.5">
          {review.photos.map((photo) => (
            <span key={photo.src} className="relative size-16 overflow-hidden rounded-sm">
              <Image src={photo.src} alt={photo.alt} fill sizes="64px" className="object-cover" />
            </span>
          ))}
        </div>
      ) : null}
      {review.reply ? (
        <p className="rounded-sm bg-surface-sunken px-3 py-2.5">
          <strong className="block font-medium">Resposta do proprietário</strong>
          {review.reply}
        </p>
      ) : null}
    </article>
  );
}

type Props = { content: StorefrontContent; storeName: string };

function Score({ content }: { content: StorefrontContent }) {
  const summary = content.reviewsSummary;
  return (
    <p className="flex items-center gap-3">
      <strong className="font-heading text-section tabular-nums">
        <span className="sr-only">Nota </span>
        {formatScore(summary.score)}
      </strong>
      <span className="flex flex-col gap-1 text-body-sm text-text-muted">
        <Stars value={summary.score} className="text-review-yellow [&_svg]:size-4" />
        {formatCount(summary.count, "avaliação", "avaliações")} no Google
      </span>
    </p>
  );
}

function SampleNote({ content }: { content: StorefrontContent }) {
  return content.sample ? (
    <p className="mt-5 text-caption text-text-muted">
      Avaliações e notas de exemplo. Na loja real, entram as avaliações do Google da própria loja.
    </p>
  ) : null;
}

const tapes = ["bg-accent-subtle", "bg-brand-subtle", "bg-info-subtle", "bg-warning-subtle"];
const tilts = ["-rotate-1", "rotate-1", "rotate-0", "-rotate-1"];
const NOTES = 8;

/** Reviews as notes held with tape, like the cards that come back to the shop. */
function NoteReviews({ content }: Props) {
  return (
    <section aria-labelledby="avaliacoes" className="bg-surface-sunken py-14 lg:py-20">
      <div className="mx-auto w-full max-w-content px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="avaliacoes" className="font-heading text-section text-balance">
            Bilhetes de quem já recebeu
          </h2>
          <Score content={content} />
        </Reveal>
        <ul className="mt-8 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {content.reviews.slice(0, NOTES).map((review, index) => (
            <li
              key={review.id}
              className={cn(
                "relative flex flex-col gap-3 bg-surface-raised p-5 pt-7 shadow-md",
                tilts[index % tilts.length],
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute -top-2 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2",
                  tapes[index % tapes.length],
                )}
              />
              <p className="font-heading text-subheading italic">{review.text}</p>
              <p className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-border-strong pt-3 text-body-sm">
                <strong className="truncate font-semibold">{review.author}</strong>
                <Stars value={review.stars} className="text-review-yellow" />
                <span className="sr-only">{review.stars} de 5 estrelas</span>
              </p>
            </li>
          ))}
        </ul>
        <SampleNote content={content} />
      </div>
    </section>
  );
}

/** One review, large, standing for all the others. */
function QuoteReview({ content }: Props) {
  // The longest five-star review with a photo tells the most; without photos, the longest.
  const best = [...content.reviews].sort(
    (a, b) =>
      b.stars - a.stars ||
      Number(Boolean(b.photos?.length)) - Number(Boolean(a.photos?.length)) ||
      b.text.length - a.text.length,
  )[0];
  const photo = best.photos?.[0];

  return (
    <section aria-labelledby="avaliacoes" className="py-14 lg:py-20">
      <div className="mx-auto w-full max-w-content px-4 sm:px-6 lg:px-8">
        <h2 id="avaliacoes" className="sr-only">
          Avaliações de clientes
        </h2>
        <Reveal className="grid items-center gap-6 lg:grid-cols-7 lg:gap-12">
          {photo ? (
            <span className="relative block aspect-4/3 overflow-hidden rounded-lg lg:col-span-3 lg:aspect-square">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
              />
            </span>
          ) : null}
          <figure className={photo ? "lg:col-span-4" : "mx-auto max-w-prose lg:col-span-7"}>
            <blockquote className="font-heading text-title text-balance">“{best.text}”</blockquote>
            <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border-strong pt-4">
              <span className="text-body-sm">
                <strong className="font-semibold">{best.author}</strong>
                <span className="text-text-muted"> · {best.when}</span>
              </span>
              <Score content={content} />
            </figcaption>
          </figure>
        </Reveal>
        <SampleNote content={content} />
      </div>
    </section>
  );
}

/** What customers say, in the look the shop chose. */
export function Reviews(props: Props) {
  const { storeId } = useStorefront();
  const variant = useSiteVariant(storeId, "reviews");
  if (props.content.reviews.length === 0) return null;
  if (variant === "notes") return <NoteReviews {...props} />;
  return variant === "quote" ? <QuoteReview {...props} /> : <GoogleReviews {...props} />;
}

/** Review score with its distribution and a slow, continuous row of reviews. */
function GoogleReviews({ content, storeName }: { content: StorefrontContent; storeName: string }) {
  const { reviewsSummary: summary, reviews, contact } = content;
  if (reviews.length === 0) return null;
  const link = mapsSearch(`${storeName} ${contact.street} ${contact.district}`);

  return (
    <section aria-labelledby="avaliacoes" className="overflow-hidden py-14 lg:py-20">
      <div className="mx-auto w-full max-w-content px-4 sm:px-6 lg:px-8">
        <h2 id="avaliacoes" className="sr-only">
          Avaliações no Google
        </h2>
        <Reveal className="flex flex-wrap items-center gap-x-10 gap-y-5">
          <div className="flex items-center gap-5">
            <span aria-hidden className="tracking-tight font-sans text-callout font-medium">
              {wordmark.map(([letter, color], index) => (
                <span key={index} className={color}>
                  {letter}
                </span>
              ))}
            </span>
            <strong className="font-sans text-section font-normal tabular-nums">
              <span className="sr-only">Nota </span>
              {formatScore(summary.score)}
            </strong>
            <span className="flex flex-col gap-1 text-body-sm text-text-muted">
              <Stars value={summary.score} className="text-review-yellow [&_svg]:size-4" />
              {formatCount(summary.count, "avaliação", "avaliações")}
            </span>
          </div>
          <ul aria-label="Distribuição das notas" className="flex w-full max-w-56 flex-col gap-1.5">
            {summary.distribution.map((share, index) => (
              <li key={index} className="flex items-center gap-3 text-caption text-text-muted">
                <span className="w-2 tabular-nums">{5 - index}</span>
                <span className="sr-only">estrelas: {share}%</span>
                <span
                  aria-hidden
                  className="h-1.5 flex-1 overflow-hidden rounded-pill bg-surface-sunken"
                >
                  <span
                    className="block h-full rounded-pill bg-review-yellow"
                    style={{ width: `${share}%` }}
                  />
                </span>
              </li>
            ))}
          </ul>
          <a
            href={link}
            target="_blank"
            rel="noopener"
            className="flex h-(--c-control-height-md) items-center rounded-pill border border-border bg-surface px-4 text-body-sm font-medium text-review-link focus-ring transition-colors duration-base hover:border-border-strong lg:ml-auto"
          >
            Ver todas no Google
          </a>
        </Reveal>
      </div>

      {/* The row repeats once so the loop has no seam; the copy is hidden from assistive tech. */}
      <div
        tabIndex={0}
        role="group"
        aria-label="Avaliações de clientes"
        className="group relative mt-8 scrollbar-none flex overflow-x-auto focus-ring motion-safe:overflow-hidden"
      >
        <div className="flex w-max motion-safe:animate-marquee motion-safe:group-hover:[animation-play-state:paused] motion-safe:group-focus:[animation-play-state:paused]">
          <div className="flex shrink-0 gap-4 pr-4 motion-reduce:pl-4">
            {reviews.map((review, index) => (
              <ReviewCard key={review.id} review={review} index={index} />
            ))}
          </div>
          <div aria-hidden className="hidden shrink-0 gap-4 pr-4 motion-safe:flex">
            {reviews.map((review, index) => (
              <ReviewCard key={review.id} review={review} index={index} />
            ))}
          </div>
        </div>
      </div>

      {content.sample ? (
        <p className="mx-auto mt-5 w-full max-w-content px-4 text-caption text-text-muted sm:px-6 lg:px-8">
          Avaliações e notas de exemplo. Na loja real, entram as avaliações do Google da própria
          loja.
        </p>
      ) : null}
    </section>
  );
}
