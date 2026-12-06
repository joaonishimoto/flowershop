import { cn } from "@/lib/cn";

type ProgressProps = {
  value: number;
  max: number;
  /** What is being counted, for screen readers: "Pedidos prontos". */
  label: string;
  className?: string;
};

/** A thin bar that fills as work gets done. */
export function Progress({ value, max, label, className }: ProgressProps) {
  const percent = max <= 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-slow",
          percent === 100 ? "bg-success" : "bg-brand",
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
