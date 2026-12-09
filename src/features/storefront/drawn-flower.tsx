import type { CSSProperties } from "react";

import { cn } from "@/lib/cn";

const PETALS = [0, 72, 144, 216, 288];

/**
 * A five-petal flower drawn in the shop's colours, for the looks that want a
 * hand-drawn touch (Jardim desenhado, Flores que desabrocham). Decorative only.
 */
export function DrawnFlower({
  tone = "brand",
  stem = false,
  index = 0,
  className,
}: {
  tone?: "brand" | "accent";
  /** Draws a curved stem with a leaf below the flower. */
  stem?: boolean;
  /** Position in a row, so each flower sways a little out of step. */
  index?: number;
  className?: string;
}) {
  const petal = tone === "brand" ? "fill-brand" : "fill-accent-solid";
  const heart = tone === "brand" ? "fill-accent-solid" : "fill-brand";
  return (
    <svg
      aria-hidden
      viewBox={stem ? "0 0 40 80" : "0 0 40 40"}
      className={cn("overflow-visible", className)}
      style={{ "--c-stagger-index": index } as CSSProperties}
    >
      {stem ? (
        <>
          <path
            d="M20 36 C 18 52, 24 62, 20 80"
            className="fill-none stroke-success"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M21 60 C 28 54, 34 56, 36 52 C 30 50, 24 52, 21 60 Z" className="fill-success" />
        </>
      ) : null}
      <g>
        {PETALS.map((angle) => (
          <ellipse
            key={angle}
            cx="20"
            cy="10"
            rx="7"
            ry="10"
            transform={`rotate(${angle} 20 20)`}
            className={cn(petal, "opacity-90")}
          />
        ))}
        <circle cx="20" cy="20" r="5" className={heart} />
      </g>
    </svg>
  );
}
