"use client";

import { CircleCheck, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { create } from "zustand";

import { cn } from "@/lib/cn";

type Toast = { id: number; message: string; action?: ReactNode };

type ToastState = {
  toasts: Toast[];
  show: (message: string, action?: ReactNode) => void;
  dismiss: (id: number) => void;
  clear: () => void;
};

let nextId = 1;

const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  // Only the latest toast is kept: a stack of confirmations is just noise.
  show: (message, action) => set({ toasts: [{ id: nextId++, message, action }] }),
  clear: () => set({ toasts: [] }),
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));

/** Shows a short confirmation at the bottom of the screen. */
export function toast(message: string, action?: ReactNode): void {
  useToastStore.getState().show(message, action);
}

/** Removes the confirmation on screen, for when what it offered has just been opened. */
export function dismissToasts(): void {
  useToastStore.getState().clear();
}

const VISIBLE_MS = 5000;

function ToastItem({ toast: item }: { toast: Toast }) {
  const dismiss = useToastStore((state) => state.dismiss);

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(item.id), VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [dismiss, item.id]);

  return (
    <div className="pointer-events-auto flex w-full max-w-prose animate-pop-in items-center gap-3 rounded-md border border-border bg-surface-raised p-3 shadow-lg">
      <CircleCheck className="size-5 shrink-0 text-success" aria-hidden />
      <p className="min-w-0 flex-1 text-body-sm font-semibold">{item.message}</p>
      {item.action}
      <button
        type="button"
        onClick={() => dismiss(item.id)}
        aria-label="Fechar aviso"
        className="flex size-8 shrink-0 items-center justify-center rounded-md text-text-muted focus-ring hover:bg-surface-sunken"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}

/** Place once inside a theme scope. Announces each toast to screen readers. */
export function Toaster({
  aboveBar,
}: {
  /** Keeps clear of a navigation bar at the bottom of the phone. */ aboveBar?: boolean;
}) {
  const toasts = useToastStore((state) => state.toasts);
  const clear = useToastStore((state) => state.clear);
  const pathname = usePathname();

  // A confirmation belongs to the page it was shown on.
  useEffect(() => clear, [clear, pathname]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed inset-x-0 z-toast flex flex-col items-center gap-2 p-4",
        aboveBar ? "bottom-(--c-mobile-bar-height) lg:bottom-0" : "bottom-0",
      )}
    >
      {toasts.map((item) => (
        <ToastItem key={item.id} toast={item} />
      ))}
    </div>
  );
}
