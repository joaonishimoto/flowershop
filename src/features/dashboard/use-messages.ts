"use client";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import type { MessageKey } from "./messages";

const none: Partial<Record<MessageKey, string>> = {};

/** The store's own wording for each ready-made message, where it changed the default. */
export function useMessageTemplates(): Partial<Record<MessageKey, string>> {
  const { store } = useDashboard();
  return useDashboardStore((state) => state.messageTemplates[store.id]) ?? none;
}
