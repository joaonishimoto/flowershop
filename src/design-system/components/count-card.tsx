import Link from "next/link";

import { cn } from "@/lib/cn";

type CountCardProps = {
  count: number;
  label: string;
  href: string;
  /**
   * Colour when the count is above zero: `accent` and `danger` fill the card
   * like the sidebar badge, `neutral` stays on the surface. Zero is always quiet.
   */
  tone?: "accent" | "danger" | "neutral";
  className?: string;
};

/**
 * A count that opens the list behind it. No border: the fill alone says what
 * asks for attention.
 */
export function CountCard({ count, label, href, tone = "neutral", className }: CountCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-0.5 rounded-lg p-3 focus-ring transition-colors duration-fast",
        count === 0 && "bg-surface text-text-muted hover:bg-surface-sunken",
        count > 0 &&
          (tone === "danger"
            ? "bg-danger-solid text-on-danger-solid hover:opacity-90"
            : tone === "accent"
              ? "bg-accent-solid text-on-accent-solid hover:opacity-90"
              : "bg-surface text-text hover:bg-surface-sunken"),
        className,
      )}
    >
      <span className="text-title font-semibold tabular-nums">{count}</span>
      <span className="text-body-sm">{label}</span>
    </Link>
  );
}
