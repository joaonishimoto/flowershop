"use client";

import { Moon, Sun } from "lucide-react";

import { setMode, useMode } from "@/design-system/mode";

import { Button } from "./button";

export function ModeToggle() {
  const mode = useMode();
  const next = mode === "dark" ? "light" : "dark";

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => setMode(next)}
      aria-label={next === "dark" ? "Mudar para o modo escuro" : "Mudar para o modo claro"}
    >
      {mode === "dark" ? <Sun aria-hidden /> : <Moon aria-hidden />}
      <span suppressHydrationWarning>{mode === "dark" ? "Modo claro" : "Modo escuro"}</span>
    </Button>
  );
}
