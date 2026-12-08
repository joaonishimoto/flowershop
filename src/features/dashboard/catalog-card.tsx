"use client";

import { Ellipsis, ImageOff, Plus } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import { cn } from "@/lib/cn";

export type CardStatus = { tone: "on" | "off"; label: string };

type CatalogCardProps = {
  name: string;
  image?: { src: string; alt: string };
  /** Price already formatted, shown first under the name. */
  price: string;
  /** Short detail after the price, such as the type or "Caixa com 9". */
  meta?: string;
  /** Badge over the photo. Left out for things that are always on sale. */
  status?: CardStatus;
  /** Second badge over the photo, such as "Mais vendido". */
  highlight?: ReactNode;
  /** What keeps it from selling well, in the shop's words. */
  warning?: ReactNode;
  /** A control at the right of the name, such as the on-sale switch. */
  control?: ReactNode;
  /** Items of the "more actions" menu. */
  menu: ReactNode;
  menuLabel: string;
  onOpen: () => void;
  openLabel: string;
};

/** One thing the shop sells, as a photo card: the catalogue and the extras share it. */
export function CatalogCard({
  name,
  image,
  price,
  meta,
  status,
  highlight,
  warning,
  control,
  menu,
  menuLabel,
  onOpen,
  openLabel,
}: CatalogCardProps) {
  const off = status?.tone === "off";

  return (
    <li className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-surface transition-[border-color,box-shadow] duration-base hover:border-border-strong hover:shadow-md">
      <button
        type="button"
        onClick={onOpen}
        aria-label={openLabel}
        className="relative block aspect-4/3 w-full overflow-hidden bg-surface-sunken focus-ring"
      >
        {image ? (
          <Image
            src={image.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 260px, 50vw"
            // A photo just chosen on the device is still inside the page, not on a server.
            unoptimized={image.src.startsWith("data:")}
            className={cn(
              "object-cover transition-[transform,filter,opacity] duration-slow group-hover:scale-105",
              off && "opacity-60 grayscale",
            )}
          />
        ) : (
          <span className="flex size-full flex-col items-center justify-center gap-1 text-text-muted">
            <ImageOff className="size-6" aria-hidden />
            <span className="text-caption font-medium">Sem foto</span>
          </span>
        )}
      </button>

      {status || highlight ? (
        <div className="pointer-events-none absolute top-2 left-2 flex flex-wrap gap-1.5 pr-12">
          {status ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full bg-surface px-2 py-0.5 text-caption font-semibold shadow-sm",
                off ? "text-accent-text" : "text-text",
              )}
            >
              <span
                className={cn("size-2 rounded-full", off ? "bg-accent-solid" : "bg-brand")}
                aria-hidden
              />
              {status.label}
            </span>
          ) : null}
          {highlight}
        </div>
      ) : null}

      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={menuLabel}
          className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-surface text-text-muted shadow-sm focus-ring transition-colors duration-fast hover:text-text"
        >
          <Ellipsis className="size-4" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">{menu}</DropdownMenuContent>
      </DropdownMenu>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex min-w-0 flex-col">
          <p className="line-clamp-2 font-semibold" title={name}>
            {name}
          </p>
          {meta ? <p className="truncate text-body-sm text-text-muted">{meta}</p> : null}
          {warning}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2">
          <span className="font-semibold tabular-nums">{price}</span>
          {control}
        </div>
      </div>
    </li>
  );
}

/** The last card of a grid: a dashed slot that starts a new item. */
export function NewCard({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <li className="min-h-48">
      <button
        type="button"
        onClick={onClick}
        className="flex size-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border-strong text-body-sm font-semibold text-text-muted focus-ring transition-colors duration-base hover:border-brand hover:bg-brand-subtle hover:text-brand-text"
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-brand-subtle text-brand-text">
          <Plus className="size-5" aria-hidden />
        </span>
        {label}
      </button>
    </li>
  );
}

/** Grid the cards sit in, two across on a phone. */
export function CatalogGrid({ children }: { children: ReactNode }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{children}</ul>
  );
}
