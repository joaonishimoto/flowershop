"use client";

import { Bell, Search, Settings } from "lucide-react";

import { Button } from "@/design-system/components/button";
import { Kbd } from "@/design-system/components/kbd";
import { ModeToggle } from "@/design-system/components/mode-toggle";

/** The bar fixed at the top of the panel, drawn without the panel around it. */
export function TopBarDemo() {
  return (
    <div className="flex h-(--c-topbar-height) w-full items-center gap-3 rounded-lg border border-border bg-surface px-4">
      <div className="flex h-(--c-control-height-md) w-(--c-topbar-search-width) max-w-full items-center gap-2 rounded-md border border-border bg-surface-sunken px-3 text-body-sm text-text-muted">
        <Search className="size-4" aria-hidden />
        <span className="flex-1 truncate">Buscar pedido, cliente ou produto</span>
        <Kbd>⌘K</Kbd>
      </div>
      <div className="ml-auto flex items-center gap-0.5">
        <Button
          variant="ghost"
          className="relative w-(--c-control-height-md) px-0"
          aria-label="Notificações"
        >
          <Bell aria-hidden />
          <span
            aria-hidden
            className="absolute top-1.5 right-1.5 size-(--c-notify-dot-size) rounded-full bg-accent-solid ring-2 ring-surface"
          />
        </Button>
        <ModeToggle compact />
        <Button
          variant="ghost"
          className="w-(--c-control-height-md) px-0"
          aria-label="Configurações"
        >
          <Settings aria-hidden />
        </Button>
      </div>
    </div>
  );
}
