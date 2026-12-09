"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

/** Colour of a series, always one of the chart tokens. */
export type ChartColor = "money-in" | "money-out" | "chart-1" | "chart-2" | "chart-3";

const fill: Record<ChartColor, string> = {
  "money-in": "bg-money-in",
  "money-out": "bg-money-out",
  "chart-1": "bg-chart-1",
  "chart-2": "bg-chart-2",
  "chart-3": "bg-chart-3",
};
const stroke: Record<ChartColor, string> = {
  "money-in": "border-money-in",
  "money-out": "border-money-out",
  "chart-1": "border-chart-1",
  "chart-2": "border-chart-2",
  "chart-3": "border-chart-3",
};

/** Small square that names a series in a legend, the shape of the mark it stands for. */
export function LegendSwatch({ color }: { color: ChartColor }) {
  return <span className={cn("size-2.5 shrink-0 rounded-sm", fill[color])} aria-hidden />;
}

/** Short stroke that keys a series inside a tooltip. */
function LineKey({ color }: { color: ChartColor }) {
  return <span className={cn("w-3 shrink-0 border-t-2", stroke[color])} aria-hidden />;
}

export type Series = { key: string; label: string; color: ChartColor };

export function Legend({ series }: { series: readonly Series[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-text-muted">
      {series.map((item) => (
        <li key={item.key} className="flex items-center gap-1.5">
          <LegendSwatch color={item.color} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

/** Rounds the top of an axis up to a clean step: 1, 2 or 5 times a power of ten. */
export function niceCeiling(value: number): number {
  if (value <= 0) return 1;
  const raw = value / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * power).find((candidate) => candidate >= raw) ?? raw;
  return step * 4;
}

type Row = { key: string; label: string; detail?: string; values: Record<string, number> };

type ColumnChartProps = {
  /** What the chart shows, for screen readers and the table view. */
  label: string;
  series: readonly Series[];
  rows: readonly Row[];
  format: (value: number) => string;
  /** Short value for the axis, such as "R$ 2 mil". */
  formatTick?: (value: number) => string;
  /** Marks every n-th label on the bottom axis, so they never collide. */
  labelEvery?: number;
  className?: string;
};

/**
 * Columns over time, one or more series side by side. Thin columns with a
 * rounded tip, a hairline grid, a tooltip on hover and focus, and the same
 * numbers in a table below.
 */
export function ColumnChart({
  label,
  series,
  rows,
  format,
  formatTick = format,
  labelEvery = 1,
  className,
}: ColumnChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const top = niceCeiling(Math.max(0, ...rows.flatMap((row) => Object.values(row.values))));
  const ticks = [4, 3, 2, 1, 0].map((step) => (top / 4) * step);

  return (
    <figure className={cn("flex min-w-0 flex-col gap-3", className)}>
      {series.length > 1 ? <Legend series={series} /> : null}
      <div className="flex gap-2">
        <div
          className="flex h-(--c-chart-height) flex-col justify-between text-right text-caption text-text-muted tabular-nums"
          aria-hidden
        >
          {ticks.map((tick) => (
            <span key={tick} className="-my-2 leading-none">
              {formatTick(tick)}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div
            role="list"
            aria-label={label}
            className="relative flex h-(--c-chart-height) items-end border-b border-chart-grid"
            onPointerLeave={() => setActive(null)}
          >
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
              {ticks.slice(0, -1).map((tick) => (
                <span key={tick} className="border-t border-chart-grid" />
              ))}
            </div>
            {rows.map((row, index) => {
              const summary = series
                .map((item) => `${item.label} ${format(row.values[item.key] ?? 0)}`)
                .join(", ");
              return (
                <div
                  key={row.key}
                  role="listitem"
                  tabIndex={0}
                  aria-label={`${row.detail ?? row.label}: ${summary}`}
                  className="group relative flex h-full flex-1 items-end justify-center gap-(--c-chart-gap) rounded-sm outline-none focus-visible:bg-surface-sunken"
                  onPointerEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                >
                  {series.map((item) => {
                    const value = row.values[item.key] ?? 0;
                    return (
                      <span
                        key={item.key}
                        className={cn(
                          "w-full max-w-(--c-chart-bar-max) rounded-t-(--c-chart-bar-radius) transition-opacity duration-fast",
                          fill[item.color],
                          active !== null && active !== index && "opacity-40",
                        )}
                        style={{ height: value > 0 ? `${(value / top) * 100}%` : 0 }}
                      />
                    );
                  })}
                  {active === index ? (
                    <div
                      role="presentation"
                      className={cn(
                        "pointer-events-none absolute bottom-full z-popover mb-2 flex w-max flex-col gap-1 rounded-md border border-border bg-surface-raised px-3 py-2 text-caption shadow-md",
                        index < rows.length / 3
                          ? "left-0"
                          : index > (rows.length * 2) / 3
                            ? "right-0"
                            : "left-1/2 -translate-x-1/2",
                      )}
                    >
                      <span className="text-text-muted">{row.detail ?? row.label}</span>
                      {series.map((item) => (
                        <span key={item.key} className="flex items-center gap-2">
                          <LineKey color={item.color} />
                          <span className="font-semibold tabular-nums">
                            {format(row.values[item.key] ?? 0)}
                          </span>
                          <span className="text-text-muted">{item.label}</span>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className="flex text-caption text-text-muted" aria-hidden>
            {rows.map((row, index) => (
              <span key={row.key} className="flex-1 truncate text-center">
                {(rows.length - 1 - index) % labelEvery === 0 ? row.label : ""}
              </span>
            ))}
          </div>
        </div>
      </div>
      <ChartTable
        label={label}
        head={["", ...series.map((item) => item.label)]}
        rows={rows.map((row) => [
          row.detail ?? row.label,
          ...series.map((item) => format(row.values[item.key] ?? 0)),
        ])}
      />
    </figure>
  );
}

/** The numbers of a chart, folded under it, for whoever prefers to read them. */
export function ChartTable({
  label,
  head,
  rows,
}: {
  label: string;
  head: string[];
  rows: string[][];
}) {
  return (
    <details className="group/table text-body-sm">
      <summary className="w-max cursor-pointer rounded-sm text-caption text-text-muted focus-ring hover:text-text">
        Ver em tabela
      </summary>
      <Table aria-label={label} className="mt-2">
        <TableHead>
          <TableRow>
            {head.map((cell, index) => (
              <TableHeader key={`${cell}-${index}`} className={index > 0 ? "text-right" : ""}>
                {cell}
              </TableHeader>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row[0]}>
              {row.map((cell, index) => (
                <TableCell
                  key={`${index}-${cell}`}
                  className={index > 0 ? "text-right tabular-nums" : ""}
                >
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </details>
  );
}

type Slice = { key: string; label: string; value: number; color: ChartColor };

/**
 * One whole split in parts, such as the money of a period by payment method.
 * The parts carry no text: their names, amounts and shares go in the list
 * beside it (see SliceLegend), which reads the same in light and dark.
 */
export function SegmentBar({
  label,
  slices,
  format,
  thin,
}: {
  label: string;
  slices: readonly Slice[];
  format: (value: number) => string;
  thin?: boolean;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const parts = slices.filter((slice) => slice.value > 0);
  const share = (value: number) => (total === 0 ? 0 : Math.round((value / total) * 100));
  return (
    <div
      role="img"
      aria-label={`${label}: ${slices.map((s) => `${s.label} ${format(s.value)} (${share(s.value)}%)`).join(", ")}`}
      className={cn(
        "flex w-full gap-(--c-chart-gap) overflow-hidden",
        thin ? "h-(--c-segment-bar-height-thin) rounded-pill" : "h-(--c-segment-bar-height)",
        total === 0 && "rounded-sm bg-surface-sunken",
      )}
    >
      {parts.map((slice) => (
        <span
          key={slice.key}
          title={`${slice.label}: ${format(slice.value)} (${share(slice.value)}%)`}
          className={cn("min-w-0", thin ? "" : "rounded-(--c-chart-bar-radius)", fill[slice.color])}
          style={{ flexGrow: slice.value, flexBasis: 0 }}
        />
      ))}
    </div>
  );
}

/** Names, amounts and shares of a SegmentBar's parts, in the bar's order. */
export function SliceLegend({
  slices,
  format,
}: {
  slices: readonly Slice[];
  format: (value: number) => string;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  return (
    <ul className="flex flex-col divide-y divide-border text-body-sm">
      {slices.map((slice) => (
        <li key={slice.key} className="flex items-center gap-2 py-2">
          <LegendSwatch color={slice.color} />
          <span className="flex-1">{slice.label}</span>
          <span className="text-text-muted tabular-nums">
            {total === 0 ? "0%" : `${Math.round((slice.value / total) * 100)}%`}
          </span>
          <span className="w-28 text-right font-semibold tabular-nums">{format(slice.value)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Ranked bars with the name above and the amount at the tip, such as best sellers. */
export function BarList({
  label,
  rows,
  color,
  format,
  empty,
}: {
  label: string;
  /** leading: a small photo or icon before the row, such as the product's photo. */
  rows: readonly { label: string; value: number; detail?: string; leading?: ReactNode }[];
  color: ChartColor;
  format: (value: number) => string;
  empty: ReactNode;
}) {
  if (rows.length === 0) return <p className="text-body-sm text-text-muted">{empty}</p>;
  const top = Math.max(...rows.map((row) => row.value));
  return (
    <ol aria-label={label} className="flex flex-col gap-3">
      {rows.map((row) => (
        <li key={row.label} className="flex items-center gap-3">
          {row.leading}
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-body-sm">
              <span className="min-w-0 truncate">
                {row.label}
                {row.detail ? <span className="text-text-muted"> · {row.detail}</span> : null}
              </span>
              <span className="font-semibold whitespace-nowrap tabular-nums">
                {format(row.value)}
              </span>
            </div>
            <span className="flex h-(--c-bar-list-height) overflow-hidden rounded-pill bg-surface-sunken">
              <span
                className={cn("rounded-pill", fill[color])}
                style={{ width: `${top === 0 ? 0 : (row.value / top) * 100}%` }}
              />
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}

type Trend = "up" | "down" | "flat";

/** How a figure moved against the period before, signed and in words. */
export function changeOf(current: number, previous: number): { text: string; trend: Trend } | null {
  if (previous === 0) return current === 0 ? null : { text: "novo", trend: "up" };
  const percent = Math.round(((current - previous) / Math.abs(previous)) * 100);
  if (percent === 0) return { text: "igual", trend: "flat" };
  return { text: `${percent > 0 ? "+" : ""}${percent}%`, trend: percent > 0 ? "up" : "down" };
}

/**
 * A labelled number, with how it moved against the period before. `goodWhen`
 * says which direction is good news, so a drop in spending reads green.
 */
export function StatTile({
  label,
  value,
  current,
  previous,
  goodWhen = "up",
  hint,
  mark,
}: {
  label: string;
  value: string;
  current?: number;
  previous?: number;
  goodWhen?: "up" | "down";
  hint?: string;
  /** Colour of the dot beside the label, when the number is one side of the money. */
  mark?: ChartColor;
}) {
  const change =
    current === undefined || previous === undefined ? null : changeOf(current, previous);
  const good = change && change.trend !== "flat" && change.trend === goodWhen;
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-surface p-4">
      <dt className="flex items-center gap-1.5 text-body-sm text-text-muted">
        {mark ? <LegendSwatch color={mark} /> : null}
        {label}
      </dt>
      <dd className="truncate text-heading font-semibold">{value}</dd>
      {change ? (
        <dd className="flex items-center gap-1.5 text-caption text-text-muted">
          <span
            className={cn(
              "rounded-pill px-1.5 font-semibold",
              change.trend === "flat"
                ? "bg-surface-sunken"
                : good
                  ? "bg-success-subtle text-success"
                  : "bg-danger-subtle text-danger",
            )}
          >
            {change.text}
          </span>
          {hint ?? "vs. anterior"}
        </dd>
      ) : hint ? (
        <dd className="text-caption text-text-muted">{hint}</dd>
      ) : null}
    </div>
  );
}
