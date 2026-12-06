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

/** Centred modal for short decisions and confirmations. */
export function DialogContent({
  title,
  description,
  footer,
  className,
  children,
  ...props
}: OverlayContentProps) {
  const container = usePortalHost();
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className="fixed inset-0 z-modal grid animate-fade-in place-items-center overflow-y-auto bg-overlay p-4">
        <DialogPrimitive.Content
          className={cn(
            "relative flex w-full max-w-(--c-dialog-width) animate-pop-in flex-col gap-4 rounded-lg bg-surface-raised p-6 shadow-lg focus-ring",
            className,
          )}
          {...props}
        >
          <Header title={title} description={description} />
          {children}
          {footer ? <div className="flex flex-wrap justify-end gap-2 pt-2">{footer}</div> : null}
          <CloseButton />
        </DialogPrimitive.Content>
      </DialogPrimitive.Overlay>
    </DialogPrimitive.Portal>
  );
}

/** Side drawer for longer content, such as order details or the cart. */
export function SheetContent({
  title,
  description,
  footer,
  className,
  children,
  ...props
}: OverlayContentProps) {
  const container = usePortalHost();
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className="fixed inset-0 z-overlay animate-fade-in bg-overlay" />
      <DialogPrimitive.Content
        className={cn(
          "fixed inset-y-0 right-0 z-modal flex w-full max-w-(--c-sheet-width) animate-slide-in-right flex-col gap-4 border-l border-border bg-surface-raised p-6 shadow-lg focus-ring",
          className,
        )}
        {...props}
      >
        <Header title={title} description={description} />
        <div className="-mx-6 flex-1 overflow-y-auto px-6">{children}</div>
        {footer ? <div className="flex flex-wrap justify-end gap-2">{footer}</div> : null}
        <CloseButton />
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
