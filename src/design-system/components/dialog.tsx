"use client";

import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

import { usePortalHost } from "./portal-host";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

function CloseButton() {
  return (
    <DialogPrimitive.Close
      aria-label="Fechar"
      className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-md text-text-muted focus-ring transition-colors duration-fast hover:bg-surface-sunken hover:text-text"
    >
      <X className="size-4" aria-hidden />
    </DialogPrimitive.Close>
  );
}

type OverlayContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  title: string;
  description?: string;
  footer?: ReactNode;
};

function Header({ title, description }: Pick<OverlayContentProps, "title" | "description">) {
  return (
    <div className="flex flex-col gap-1 pr-10">
      <DialogPrimitive.Title className="font-heading text-heading font-semibold">
        {title}
      </DialogPrimitive.Title>
      {description ? (
        <DialogPrimitive.Description className="text-body-sm text-text-muted">
          {description}
        </DialogPrimitive.Description>
      ) : null}
    </div>
  );
}

type DialogTone = "brand" | "accent" | "warning" | "danger";

const toneClassName: Record<DialogTone, { icon: string; strip: string }> = {
  brand: { icon: "bg-brand-subtle text-brand-text", strip: "bg-brand" },
  accent: { icon: "bg-accent-subtle text-accent-text", strip: "bg-accent-solid" },
  warning: { icon: "bg-warning-subtle text-warning", strip: "bg-warning" },
  danger: { icon: "bg-danger-subtle text-danger", strip: "bg-danger" },
};

type DialogContentProps = OverlayContentProps & {
  /** Says at a glance what kind of moment this is: money in, a closing, a cancellation. */
  icon?: ReactNode;
  /** Colour of the icon and of the strip on top. Danger is for what removes or cancels. */
  tone?: DialogTone;
  /** A short line on the left of the footer, such as a shortcut or what happens next. */
  footerNote?: ReactNode;
  /**
   * "lg" is a roomy modal for a form that is filled in, such as a product with its photo:
   * it is wider, never taller than the screen, and its body scrolls under a fixed header and footer.
   */
  size?: "md" | "lg";
};

/** Centred modal for short decisions and confirmations, or with size "lg" for a whole form. */
export function DialogContent({
  title,
  description,
  footer,
  icon,
  tone = "brand",
  footerNote,
  size = "md",
  className,
  children,
  ...props
}: DialogContentProps) {
  const container = usePortalHost();
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className="fixed inset-0 z-modal grid animate-fade-in place-items-center overflow-y-auto bg-overlay p-4">
        <DialogPrimitive.Content
          className={cn(
            "relative flex w-full min-w-0 animate-pop-in flex-col gap-5 overflow-hidden rounded-lg bg-surface-raised p-6 shadow-lg focus-ring",
            size === "lg"
              ? "max-h-(--c-dialog-max-height) max-w-(--c-dialog-width-lg)"
              : "max-w-(--c-dialog-width)",
            footer && "pb-0",
            className,
          )}
          {...props}
        >
          {icon ? (
            <span
              aria-hidden
              className={cn(
                "absolute inset-x-0 top-0 h-(--c-dialog-accent-height)",
                toneClassName[tone].strip,
              )}
            />
          ) : null}
          <div className="flex items-start gap-4">
            {icon ? (
              <span
                aria-hidden
                className={cn(
                  "flex size-(--c-dialog-icon-size) shrink-0 items-center justify-center rounded-full [&_svg]:size-5",
                  toneClassName[tone].icon,
                )}
              >
                {icon}
              </span>
            ) : null}
            <div className="min-w-0 flex-1">
              <Header title={title} description={description} />
            </div>
          </div>
          {size === "lg" ? (
            <div className="-mx-6 min-h-0 flex-1 overflow-y-auto px-6">{children}</div>
          ) : (
            children
          )}
          {footer ? (
            <div className="-mx-6 flex items-center justify-end gap-2 border-t border-border bg-surface-sunken px-6 py-4">
              {footerNote ? (
                <span className="mr-auto min-w-0 flex-1 text-caption text-text-muted">
                  {footerNote}
                </span>
              ) : null}
              {footer}
            </div>
          ) : null}
          <CloseButton />
        </DialogPrimitive.Content>
      </DialogPrimitive.Overlay>
    </DialogPrimitive.Portal>
  );
}

type SheetContentProps = OverlayContentProps & {
  /** "lg" gives room to forms that are filled in, such as a new order. */
  size?: "md" | "lg";
  /** Something under the title that belongs to the whole drawer, such as where an order came from. */
  toolbar?: ReactNode;
  /** "receipt" draws the footer as a till receipt, for totals. */
  footerTone?: "plain" | "receipt";
};

/** Side drawer for longer content, such as order details or the cart. */
export function SheetContent({
  title,
  description,
  footer,
  size = "md",
  toolbar,
  footerTone = "plain",
  className,
  children,
  ...props
}: SheetContentProps) {
  const container = usePortalHost();
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className="fixed inset-0 z-overlay animate-fade-in bg-overlay" />
      <DialogPrimitive.Content
        className={cn(
          "fixed inset-y-0 right-0 z-modal flex w-full animate-slide-in-right flex-col gap-4 border-l border-border bg-surface-raised p-6 shadow-lg focus-ring",
          size === "lg" ? "max-w-(--c-sheet-width-lg)" : "max-w-(--c-sheet-width)",
          footerTone === "receipt" && "pb-0",
          className,
        )}
        {...props}
      >
        <Header title={title} description={description} />
        {toolbar}
        <div className="-mx-6 flex-1 overflow-y-auto px-6">{children}</div>
        {footer ? (
          <div
            className={cn(
              "flex flex-wrap justify-end gap-2",
              footerTone === "plain" &&
                "-mx-6 -mb-6 border-t border-border bg-surface-sunken px-6 py-4",
              footerTone === "receipt" &&
                "-mx-6 -mt-4 bg-surface-sunken px-6 pt-5 pb-6 edge-perforated",
            )}
          >
            {footer}
          </div>
        ) : null}
        <CloseButton />
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

type PanelContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  /** Read by screen readers. The panel draws its own visible heading. */
  title: string;
};

/**
 * Roomy panel for rich content, such as a product with its options. It rises
 * from the bottom edge on phones and sits in the centre on larger screens.
 */
export function PanelContent({ title, className, children, ...props }: PanelContentProps) {
  const container = usePortalHost();
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className="fixed inset-0 z-modal grid animate-fade-in items-end overflow-y-auto bg-overlay md:place-items-center md:p-4">
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            "relative max-h-(--c-panel-max-height) w-full animate-slide-in-up overflow-y-auto rounded-t-lg bg-bg shadow-lg focus-ring md:max-h-none md:max-w-(--c-panel-width) md:animate-pop-in md:overflow-hidden md:rounded-lg",
            className,
          )}
          {...props}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          {children}
          <DialogPrimitive.Close
            aria-label="Fechar"
            className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-surface text-text shadow-md focus-ring transition-colors duration-fast hover:bg-surface-sunken"
          >
            <X className="size-5" aria-hidden />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Overlay>
    </DialogPrimitive.Portal>
  );
}
