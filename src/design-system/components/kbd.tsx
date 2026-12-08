import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** A keyboard key, shown beside the action it triggers: ⌘ ↵, /, Esc. */
export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-(--c-kbd-height) min-w-(--c-kbd-height) items-center justify-center rounded-sm border border-current/25 px-1 font-sans text-caption font-semibold opacity-80",
        className,
      )}
      {...props}
    />
  );
}
