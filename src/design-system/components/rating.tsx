import { Star } from "lucide-react";

import { cn } from "@/lib/cn";

const score = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const FIVE = [1, 2, 3, 4, 5];

/** Five stars, filled up to the rounded score. Decorative: pair it with the number. */
export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex gap-0.5 text-rating", className)}>
      {FIVE.map((star) => (
        <Star
          key={star}
          className={cn("size-3.5", star <= Math.round(value) ? "fill-current" : "opacity-40")}
        />
      ))}
    </span>
  );
}

type RatingProps = { value: number; count?: number; className?: string };

/** Review score with its stars and how many reviews it comes from: ★★★★★ 4,9 (312). */
export function Rating({ value, count, className }: RatingProps) {
  return (
    <p className={cn("flex items-center gap-1.5 text-body-sm text-text-muted", className)}>
      <Stars value={value} />
      <span>
        <span className="sr-only">Nota </span>
        {score.format(value)}
        {count === undefined ? null : (
          <>
            {" "}
            <span aria-hidden>({count})</span>
            <span className="sr-only">, {count} avaliações</span>
          </>
        )}
      </span>
    </p>
  );
}

export const formatScore = (value: number) => score.format(value);
