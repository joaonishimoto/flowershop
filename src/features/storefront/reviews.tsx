import Image from "next/image";

import type { StorefrontContent, StorefrontReview } from "@/data/schemas/storefront";
import { formatScore, Stars } from "@/design-system/components/rating";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";

import { Reveal } from "./reveal";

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
            "flex size-10 shrink-0 items-center justify-center rounded-full text-body font-medium text-text-inverse",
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

/** Review score with its distribution and a slow, continuous row of reviews. */
export function Reviews({ content, storeName }: { content: StorefrontContent; storeName: string }) {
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
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken"
                >
                  <span
                    className="block h-full rounded-full bg-review-yellow"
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
            className="flex h-(--c-control-height-md) items-center rounded-full border border-border bg-surface px-4 text-body-sm font-medium text-review-link focus-ring transition-colors duration-base hover:border-border-strong lg:ml-auto"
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
