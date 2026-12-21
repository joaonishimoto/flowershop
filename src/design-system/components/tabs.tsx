"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export const Tabs = TabsPrimitive.Root;

/**
 * "line": tabs over the content, underlined when active.
 * "side": the same on small screens; from `lg` a vertical list beside the
 * content, like the settings menu of Notion or ClickUp.
 */
type TabsVariant = "line" | "side";

export function TabsList({
  className,
  variant = "line",
  ...props
}: ComponentProps<typeof TabsPrimitive.List> & { variant?: TabsVariant }) {
  return (
    <TabsPrimitive.List
      className={cn(
        "scrollbar-none flex gap-1 overflow-x-auto overflow-y-hidden shadow-(--c-tabs-rule)",
        variant === "side" &&
          "lg:sticky lg:top-6 lg:w-(--c-settings-nav-width) lg:shrink-0 lg:flex-col lg:gap-0.5 lg:shadow-none",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  variant = "line",
  ...props
}: ComponentProps<typeof TabsPrimitive.Trigger> & { variant?: TabsVariant }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "border-b-2 border-transparent px-3 py-2 text-body-sm font-semibold whitespace-nowrap text-text-muted",
        "rounded-t-sm focus-ring outline-offset-(--c-tab-focus-offset) transition-colors duration-fast hover:text-text",
        "data-[state=active]:border-brand data-[state=active]:text-text",
        variant === "side" && [
          "flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0",
          "lg:rounded-md lg:border-b-0 lg:text-left lg:hover:bg-surface-sunken",
          "lg:data-[state=active]:bg-brand-subtle lg:data-[state=active]:text-brand-text",
        ],
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content className={cn("pt-4 focus-ring", className)} {...props} />;
}
