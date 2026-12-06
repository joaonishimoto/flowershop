"use client";

import { Moon, Sun } from "lucide-react";

import { setMode, useMode } from "@/design-system/mode";

import { Button } from "./button";

/** `compact` shows only the icon, for crowded headers. */
export function ModeToggle({ compact = false }: { compact?: boolean }) {
  const mode = useMode();
  const next = mode === "dark" ? "light" : "dark";

  return (
    <Button
      variant={compact ? "ghost" : "secondary"}
      size={compact ? "md" : "sm"}
      className={compact ? "w-(--c-control-height-md) px-0" : undefined}
      onClick={() => setMode(next)}
      aria-label={next === "dark" ? "Mudar para o modo escuro" : "Mudar para o modo claro"}
    >
      {mode === "dark" ? <Sun aria-hidden /> : <Moon aria-hidden />}
      {compact ? null : (
        <span suppressHydrationWarning>{mode === "dark" ? "Modo claro" : "Modo escuro"}</span>
      )}
    </Button>
  );
}
