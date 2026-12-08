"use client";

import { useSyncExternalStore } from "react";

import { CART_BUTTON_ID } from "./storefront-ui-store";

/** Marks the photo that flies to the cart when the product beside it is added. */
export const FLIGHT_PHOTO = "data-flight-photo";

/* How many photos are on their way to the cart. The badge waits for them to land. */
let inAir = 0;
const listeners = new Set<() => void>();
const setInAir = (value: number) => {
  inAir = value;
  for (const listener of listeners) listener();
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Number of photos still flying to the cart. */
export function useFlightsInAir(): number {
  return useSyncExternalStore(
    subscribe,
    () => inAir,
    () => 0,
  );
}

/** A token's value, as the store's theme scope resolves it. */
function token(scope: Element, name: string): string {
  return getComputedStyle(scope).getPropertyValue(name).trim();
}

/** "700ms" or "0.7s" in milliseconds. */
function milliseconds(value: string): number {
  const amount = Number.parseFloat(value);
  return value.endsWith("ms") ? amount : amount * 1000;
}

/** Nearest photo marked with FLIGHT_PHOTO, looking outwards from the button. */
function photoNear(from: Element): HTMLElement | null {
  for (let current: Element | null = from; current; current = current.parentElement) {
    const photo = current.querySelector<HTMLElement>(`[${FLIGHT_PHOTO}]`);
    if (photo) return photo;
  }
  return null;
}

function inView(rect: DOMRect): boolean {
  return (
    rect.width > 0 &&
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < window.innerHeight &&
    rect.left < window.innerWidth
  );
}

/** A copy of the photo, without the badges laid over it. */
function copyOf(photo: HTMLElement): HTMLElement {
  const image = photo.querySelector("img");
  if (!image) return photo.cloneNode(true) as HTMLElement;
  const copy = document.createElement("img");
  copy.src = image.currentSrc || image.src;
  copy.alt = "";
  copy.className = "size-full object-cover";
  return copy;
}

/**
 * Sends a copy of the product photo along an arc to the cart button, which
 * hops when it lands. Call it with the button that adds the product, just
 * before adding it. Does nothing for customers who ask for less motion, or
 * when the photo or the cart is out of sight. `to` replaces the header's cart
 * button, for demos.
 */
export function flyToCart(from: Element, to?: HTMLElement | null) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cart = to ?? document.getElementById(CART_BUTTON_ID);
  const photo = photoNear(from);
  if (!cart || !photo) return;
  const start = photo.getBoundingClientRect();
  const end = cart.getBoundingClientRect();
  if (!inView(start) || !inView(end)) return;

  // Inside the store's scope, so the copy sees the store's tokens.
  const scope = photo.closest("[data-theme]") ?? document.body;
  const duration = milliseconds(token(scope, "--c-flight-duration"));
  if (!(duration > 0)) return;

  // The outer layer carries the sideways motion, the inner one the rise and the shrink.
  const flier = document.createElement("div");
  flier.setAttribute("aria-hidden", "true");
  flier.className = "pointer-events-none fixed z-toast";
  Object.assign(flier.style, {
    left: `${start.left}px`,
    top: `${start.top}px`,
    width: "var(--c-flight-end-size)",
    height: `${start.height}px`,
  });
  scope.append(flier);
  const endSize = flier.getBoundingClientRect().width;
  flier.style.width = `${start.width}px`;

  const body = document.createElement("div");
  body.className = "size-full overflow-hidden rounded-md bg-surface-sunken shadow-lg";
  body.append(copyOf(photo));
  flier.append(body);

  const dx = end.left + end.width / 2 - (start.left + start.width / 2);
  const dy = end.top + end.height / 2 - (start.top + start.height / 2);

  flier.animate([{ translate: "0 0" }, { translate: `${dx}px 0` }], {
    duration,
    easing: token(scope, "--c-flight-ease-x"),
    fill: "forwards",
  });
  const flight = body.animate(
    [
      { translate: "0 0", scale: "1", borderRadius: token(scope, "--s-radius-md"), opacity: 1 },
      { opacity: 1, offset: 0.75 },
      {
        translate: `0 ${dy}px`,
        scale: `${endSize / start.width} ${endSize / start.height}`,
        borderRadius: "50%",
        opacity: 0.4,
      },
    ],
    { duration, easing: token(scope, "--c-flight-ease-y"), fill: "forwards" },
  );

  setInAir(inAir + 1);
  const land = () => {
    flier.remove();
    setInAir(Math.max(0, inAir - 1));
    const bump = Number.parseFloat(token(scope, "--c-cart-bump-scale"));
    cart.animate([{ scale: "1" }, { scale: `${bump}` }, { scale: "1" }], {
      duration: milliseconds(token(scope, "--c-cart-bump-duration")),
      easing: token(scope, "--s-ease-soft"),
    });
  };
  flight.finished.then(land, land);
}
