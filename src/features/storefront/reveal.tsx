"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Lets a block rise gently into place the first time it scrolls into view.
 * Visitors who prefer less motion, and browsers without scripts, see it at once.
 * It also marks itself data-reveal ("waiting", then "shown"), so the reveal-*
 * utilities can bring its children in one after another.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "waiting" | "shown">("idle");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setState("shown");
          observer.disconnect();
        } else {
          setState((current) => (current === "idle" ? "waiting" : current));
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-reveal={state}
      className={cn(
        "motion-safe:transition-[opacity,translate] motion-safe:duration-slower motion-safe:ease-soft",
        state === "waiting" && "motion-safe:translate-y-4 motion-safe:opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
