"use client";

import { useMemo, useSyncExternalStore } from "react";

const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, MINUTE / 2);
  return () => window.clearInterval(timer);
}

const currentMinute = () => Math.floor(Date.now() / MINUTE);
const noMinute = () => null;

/**
 * The current time, refreshed every minute. Null on the server and during
 * hydration, so anything that depends on the clock renders after the page is
 * live and the first client render matches the server.
 */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribe, currentMinute, noMinute);
  return useMemo(() => (minute === null ? null : new Date()), [minute]);
}
