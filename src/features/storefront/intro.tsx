"use client";

import { Flower2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";

const SEEN_KEY = "flowershop:intro";

/** Runs before the page paints: marks <html> when this visit already saw the opening. */
// Inside the panel's preview (a frame) the opening never plays.
export const introInitScript = `try{if(sessionStorage.getItem("${SEEN_KEY}")||window.self!==window.top)document.documentElement.dataset.introSeen=""}catch(e){}`;

let seenBefore: boolean | undefined;

/** True when the opening was already shown in this visit. Read once, then remembered. */
function readSeen(): boolean {
  if (seenBefore === undefined) {
    try {
      seenBefore = window.sessionStorage.getItem(SEEN_KEY) !== null || window.self !== window.top;
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      seenBefore = false;
    }
  }
  return seenBefore;
}

const subscribe = () => () => {};
const petals = ["left-1/8", "left-1/4", "left-1/2", "left-3/4", "left-5/6"];
const petalTone = ["bg-accent/50", "bg-surface", "bg-accent-text/60"];

/**
 * Opening curtain with the store's name, shown once per visit. It leaves on
 * its own, and sooner on a tap or Esc. People who prefer less motion never see it.
 */
export function Intro({ name }: { name: string }) {
  const seen = useSyncExternalStore(subscribe, readSeen, () => false);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (seen || gone) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLeaving(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [seen, gone]);

  if (seen || gone) return null;

  return (
    <div
      aria-hidden
      data-leaving={leaving || undefined}
      onClick={() => setLeaving(true)}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setGone(true);
      }}
      className="fixed inset-0 z-toast curtain grid cursor-pointer place-items-center overflow-hidden bg-accent-subtle"
    >
      {petals.map((position, index) => (
        <span
          key={position}
          style={{ "--c-stagger-index": index } as CSSProperties}
          className={`petal ${position} ${petalTone[index % petalTone.length]}`}
        />
      ))}
      <div className="grid justify-items-center gap-3 px-6 text-brand-text">
        <Flower2 className="size-16 animate-intro-bloom" strokeWidth={1.25} />
        <p className="flex flex-wrap justify-center font-heading text-title">
          {[...name].map((letter, index) => (
            <span
              key={index}
              style={{ "--c-stagger-index": index } as CSSProperties}
              className="animate-intro-letter whitespace-pre"
            >
              {letter}
            </span>
          ))}
        </p>
        <span className="mt-1 block h-0.5 w-36 overflow-hidden rounded-full bg-accent-text/20">
          <span className="block h-full origin-left animate-intro-fill bg-accent-text" />
        </span>
      </div>
    </div>
  );
}
