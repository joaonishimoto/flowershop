import type { Ref } from "react";

/** What the page header's main button asks of the open tab: start a new item. */
export type TabHandle = { create: () => void };
export type TabHandleProps = { ref?: Ref<TabHandle> };
