"use client";

import { ExternalLink, Eye, Monitor, RotateCw, Smartphone } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Button, buttonVariants } from "@/design-system/components/button";
import { Dialog, DialogContent, DialogTrigger } from "@/design-system/components/dialog";
import { Segmented } from "@/design-system/components/segmented";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";

type Device = "desktop" | "mobile";

/** The width each device is drawn at before being scaled down to fit. */
const frameWidth: Record<Device, number> = { desktop: 1280, mobile: 390 };

type PreviewProps = {
  slug: string;
  /** Address params, such as a showcase to show before it is on. */
  query?: string;
  /** Where the page opens, such as "catalogo". */
  hash?: string;
  className?: string;
};

/**
 * The storefront itself, live and scaled down, as a computer or a phone shows
 * it. What the panel saves reaches it at once, without reloading.
 */
export function StorefrontPreview({ slug, query, hash, className }: PreviewProps) {
  const [device, setDevice] = useState<Device>("desktop");
  const [reloads, setReloads] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const width = frameWidth[device];
  const scale = size.width > 0 ? Math.min(1, size.width / width) : 0;
  const href = `${routes.storefront(slug)}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-surface",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-border px-2 py-1.5">
        <Segmented
          label="Ver como"
          value={device}
          onChange={setDevice}
          options={[
            {
              value: "desktop",
              label: (
                <>
                  <Monitor aria-hidden />
                  <span className="sr-only">Computador</span>
                </>
              ),
            },
            {
              value: "mobile",
              label: (
                <>
                  <Smartphone aria-hidden />
                  <span className="sr-only">Celular</span>
                </>
              ),
            },
          ]}
        />
        <p className="min-w-0 flex-1 truncate text-caption text-text-muted">Atualiza sozinha</p>
        <Button
          variant="ghost"
          size="sm"
          className="w-(--c-control-height-sm) px-0"
          aria-label="Recarregar a prévia"
          title="Recarregar"
          onClick={() => setReloads((count) => count + 1)}
        >
          <RotateCw aria-hidden />
        </Button>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label="Abrir a vitrine numa nova aba"
          title="Abrir a vitrine"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "w-(--c-control-height-sm) px-0",
          )}
        >
          <ExternalLink aria-hidden />
        </a>
      </div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden bg-surface-sunken">
        {scale > 0 ? (
          <iframe
            key={`${href}-${reloads}`}
            src={href}
            title="Prévia da vitrine"
            className="absolute top-0 left-1/2 origin-top border-0 bg-bg"
            style={{
              width,
              height: size.height / scale,
              transform: `translateX(-50%) scale(${scale})`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

/**
 * A settings page with the live preview beside it on wide screens, and a
 * button that opens the preview on smaller ones.
 */
export function PreviewDock({ children, ...preview }: PreviewProps & { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 xl:grid xl:grid-cols-(--c-preview-dock-columns) xl:items-start xl:gap-8">
      <div className="xl:hidden">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary">
              <Eye aria-hidden />
              Ver prévia
            </Button>
          </DialogTrigger>
          <DialogContent
            size="lg"
            title="Prévia da vitrine"
            description="Muda junto com o que você escolher."
          >
            <StorefrontPreview {...preview} className="h-(--c-preview-dialog-height)" />
          </DialogContent>
        </Dialog>
      </div>
      <div className="min-w-0">{children}</div>
      <aside
        aria-label="Prévia da vitrine"
        className="sticky top-(--c-preview-top) hidden h-(--c-preview-height) xl:flex"
      >
        <StorefrontPreview {...preview} className="w-full" />
      </aside>
    </div>
  );
}
