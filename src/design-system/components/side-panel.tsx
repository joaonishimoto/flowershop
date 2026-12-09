"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Kbd } from "./kbd";

type SidePanelProps = {
  title: string;
  description?: string;
  /** Moves to the previous or next item of the list beside it. Left out at the ends. */
  onPrevious?: () => void;
  onNext?: () => void;
  onClose: () => void;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
};

const iconButton =
  "flex size-8 items-center justify-center rounded-md text-text-muted focus-ring transition-colors duration-fast hover:bg-surface-sunken hover:text-text disabled:pointer-events-none disabled:opacity-40";

/**
 * A column docked to the right of a list, Notion style: it shows one item while
 * the list stays in view and usable, and steps through the items with J and K.
 */
export function SidePanel({
  title,
  description,
  onPrevious,
  onNext,
  onClose,
  footer,
  className,
  children,
}: SidePanelProps) {
  return (
    <aside
      aria-label={title}
      className={cn(
        "sticky top-(--c-topbar-height) flex h-(--c-side-panel-height) w-(--c-side-panel-width) shrink-0 animate-slide-in-right flex-col border-l border-border bg-surface-raised",
        className,
      )}
    >
      <header className="flex items-start gap-2 border-b border-border px-5 py-4">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="font-heading text-heading font-semibold">{title}</h2>
          {description ? <p className="text-body-sm text-text-muted">{description}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            className={iconButton}
            onClick={onPrevious}
            disabled={!onPrevious}
            aria-label="Anterior (K)"
            title="Anterior (K)"
          >
            <ChevronUp className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            className={iconButton}
            onClick={onNext}
            disabled={!onNext}
            aria-label="Próximo (J)"
            title="Próximo (J)"
          >
            <ChevronDown className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            className={iconButton}
            onClick={onClose}
            aria-label="Fechar (Esc)"
            title="Fechar (Esc)"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
      {footer ? (
        <div className="flex items-center justify-end gap-2 border-t border-border bg-surface-sunken px-5 py-3">
          <span className="mr-auto hidden items-center gap-1 text-caption text-text-muted xl:flex">
            <Kbd>J</Kbd>
            <Kbd>K</Kbd>
            para navegar
          </span>
          {footer}
        </div>
      ) : null}
    </aside>
  );
}
