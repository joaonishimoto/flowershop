"use client";

import { Check, ChevronDown } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import {
  Children,
  isValidElement,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

import { cn } from "@/lib/cn";

import { controlClassName } from "./input";
import { usePortalHost } from "./portal-host";

type Option = { value: string; label: ReactNode; disabled: boolean };

/** Reads the <option> children, so the component is written like a native select. */
function readOptions(children: ReactNode): Option[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<ComponentProps<"option">>(child) || child.type !== "option") return [];
    const { value, children: label, disabled } = child.props;
    return [{ value: String(value ?? label ?? ""), label, disabled: disabled === true }];
  });
}

type SelectProps = Omit<ComponentProps<"select">, "multiple" | "size">;

/**
 * Dropdown with the design system's own list, written and wired exactly like
 * a native select: <option> children, `value`, `onChange`, or a form
 * library's `register`. A hidden native select stays underneath as the form
 * field, and the visible button and list drive it. An option with an empty
 * value is shown as the placeholder.
 */
export function Select({
  className,
  children,
  id,
  disabled,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ref,
  ...native
}: SelectProps) {
  const container = usePortalHost();
  const nativeRef = useRef<HTMLSelectElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [current, setCurrent] = useState("");

  const options = readOptions(children);
  const placeholder = options.find((option) => option.value === "")?.label;

  // The native select is the source of truth: a form library may set it
  // directly (first value, reset), so the visible value follows it.
  // It runs after every render on purpose, and stops as soon as the two match.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const value = nativeRef.current?.value ?? "";
    if (value !== current) setCurrent(value);
  });

  const pick = (value: string) => {
    const element = nativeRef.current;
    if (!element) return;
    element.value = value;
    element.dispatchEvent(new Event("change", { bubbles: true }));
    setCurrent(element.value);
  };

  return (
    <span className="relative block">
      <select
        {...native}
        ref={(element) => {
          nativeRef.current = element;
          if (typeof ref === "function") ref(element);
          else if (ref) ref.current = element;
        }}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden
        // A form library focuses the field with an error: pass that on to the button.
        onFocus={() => triggerRef.current?.focus()}
        className="sr-only"
      >
        {children}
      </select>
      <SelectPrimitive.Root value={current} onValueChange={pick} disabled={disabled}>
        <SelectPrimitive.Trigger
          ref={triggerRef}
          id={id}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          className={cn(
            controlClassName,
            "flex h-(--c-control-height-md) items-center justify-between gap-2 text-left",
            "data-placeholder:text-text-muted data-[state=open]:border-brand-text",
            className,
          )}
        >
          <span className="min-w-0 truncate">
            <SelectPrimitive.Value placeholder={placeholder} />
          </span>
          <SelectPrimitive.Icon asChild>
            <ChevronDown className="size-4 shrink-0 text-text-muted" aria-hidden />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal container={container}>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className="z-popover max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) animate-pop-in overflow-hidden rounded-md border border-border bg-surface-raised shadow-md"
          >
            <SelectPrimitive.Viewport className="p-1">
              {options
                .filter((option) => option.value !== "")
                .map((option) => (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className={cn(
                      "flex cursor-default items-center gap-2 rounded-sm py-2 pr-8 pl-2.5 text-body-sm text-text outline-none select-none",
                      "relative data-disabled:opacity-50 data-highlighted:bg-surface-sunken data-[state=checked]:font-semibold",
                    )}
                  >
                    <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator className="absolute right-2.5">
                      <Check className="size-4 text-brand-text" aria-hidden />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </span>
  );
}
