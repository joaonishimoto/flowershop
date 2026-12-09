"use client";

import { Search } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Kbd } from "./kbd";
import { usePortalHost } from "./portal-host";

export type CommandItem = {
  id: string;
  /** An icon or a small photo on the left. */
  leading: ReactNode;
  title: string;
  /** A short second line, such as the customer or the price. */
  detail?: string;
  onSelect: () => void;
};

export type CommandGroup = { label: string; items: CommandItem[] };

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
  placeholder: string;
  groups: CommandGroup[];
  /** Shown when the query found nothing. */
  empty: string;
  /** Shown before anything is typed. */
  hint?: ReactNode;
};

/**
 * Search everything from anywhere, Notion style: a box near the top of the
 * screen, results grouped by kind, arrows to move and Enter to open.
 */
export function CommandPalette({
  open,
  onOpenChange,
  query,
  onQueryChange,
  placeholder,
  groups,
  empty,
  hint,
}: CommandPaletteProps) {
  const container = usePortalHost();
  const items = groups.flatMap((group) => group.items);
  const [active, setActive] = useState(0);
  // A new query puts the highlight back on the first result.
  const [seenQuery, setSeenQuery] = useState(query);
  if (seenQuery !== query) {
    setSeenQuery(query);
    setActive(0);
  }
  const current = Math.min(active, Math.max(items.length - 1, 0));

  const choose = (item: CommandItem | undefined) => {
    if (!item) return;
    onOpenChange(false);
    item.onSelect();
  };

  let index = -1;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Overlay className="fixed inset-0 z-modal flex animate-fade-in justify-center bg-overlay px-4 pt-(--c-command-top)">
          <DialogPrimitive.Content
            aria-describedby={undefined}
            className="flex max-h-(--c-command-max-height) w-full max-w-(--c-command-width) animate-pop-in flex-col self-start overflow-hidden rounded-lg bg-surface-raised shadow-lg"
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const step = event.key === "ArrowDown" ? 1 : -1;
                setActive((current + step + items.length) % Math.max(items.length, 1));
              } else if (event.key === "Enter") {
                event.preventDefault();
                choose(items[current]);
              }
            }}
          >
            <DialogPrimitive.Title className="sr-only">Buscar</DialogPrimitive.Title>
            <div className="flex items-center gap-2 border-b border-border px-4">
              <Search className="size-4 shrink-0 text-text-muted" aria-hidden />
              <input
                autoFocus
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                role="combobox"
                aria-expanded={items.length > 0}
                aria-controls="command-results"
                aria-activedescendant={items[current] ? `command-${items[current].id}` : undefined}
                className="h-(--c-command-input-height) min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-text-muted"
              />
              <Kbd className="text-text-muted">Esc</Kbd>
            </div>
            <div id="command-results" role="listbox" className="overflow-y-auto p-2">
              {query.trim() === "" ? (
                <div className="px-2 py-6 text-center text-body-sm text-text-muted">{hint}</div>
              ) : items.length === 0 ? (
                <p className="px-2 py-6 text-center text-body-sm text-text-muted">{empty}</p>
              ) : (
                groups
                  .filter((group) => group.items.length > 0)
                  .map((group) => (
                    <div key={group.label} role="group" aria-label={group.label} className="py-1">
                      <p className="px-2 pt-1 pb-1.5 text-caption font-medium text-text-muted">
                        {group.label}
                      </p>
                      {group.items.map((item) => {
                        index += 1;
                        const mine = index;
                        return (
                          <div
                            key={item.id}
                            id={`command-${item.id}`}
                            role="option"
                            aria-selected={mine === current}
                            onMouseMove={() => setActive(mine)}
                            onClick={() => choose(item)}
                            className={cn(
                              "flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-body-sm",
                              mine === current && "bg-surface-sunken",
                            )}
                          >
                            <span className="flex size-(--c-item-photo-sm) shrink-0 items-center justify-center text-text-muted [&_svg]:size-4">
                              {item.leading}
                            </span>
                            <span className="min-w-0 flex-1 truncate font-medium">
                              {item.title}
                            </span>
                            {item.detail ? (
                              <span className="shrink-0 truncate text-text-muted">
                                {item.detail}
                              </span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  ))
              )}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
