"use client";

import { X } from "lucide-react";
import { useState, type ClipboardEvent, type KeyboardEvent } from "react";

import { cn } from "@/lib/cn";

import { controlClassName } from "./input";

type TagInputProps = {
  value: string[];
  onChange: (value: string[]) => void;
  /** What the list holds, for screen readers: "Bairros da Zona Sul". */
  label: string;
  placeholder?: string;
  /** Tells two entries apart. By default, capitals and spaces around are ignored. */
  keyOf?: (text: string) => string;
};

const defaultKey = (text: string) => text.trim().toLowerCase();

/**
 * A list of short texts typed one after the other. Enter or a comma closes
 * each one, and a pasted list separated by commas or lines comes in at once.
 */
export function TagInput({
  value,
  onChange,
  label,
  placeholder,
  keyOf = defaultKey,
}: TagInputProps) {
  const [text, setText] = useState("");

  const add = (raw: string) => {
    const next = [...value];
    for (const part of raw.split(/[,;\n]/)) {
      const entry = part.trim().replace(/\s+/g, " ");
      if (entry && !next.some((item) => keyOf(item) === keyOf(entry))) next.push(entry);
    }
    if (next.length !== value.length) onChange(next);
    setText("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === "," || event.key === ";") {
      // Enter here closes the entry: it must not send the form around it.
      event.preventDefault();
      add(text);
    } else if (event.key === "Backspace" && text === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text");
    if (!/[,;\n]/.test(pasted)) return;
    event.preventDefault();
    add(`${text}${pasted}`);
  };

  return (
    <div
      className={cn(
        controlClassName,
        "flex min-h-(--c-control-height-md) flex-wrap items-center gap-1.5 py-1.5",
      )}
    >
      {value.length > 0 ? (
        <ul aria-label={label} className="contents">
          {value.map((item) => (
            <li
              key={keyOf(item)}
              className="inline-flex max-w-full items-center gap-0.5 rounded-pill bg-surface-sunken py-0.5 pr-0.5 pl-2.5 text-body-sm"
            >
              <span className="truncate">{item}</span>
              <button
                type="button"
                aria-label={`Tirar ${item}`}
                onClick={() => onChange(value.filter((entry) => entry !== item))}
                className="flex size-6 shrink-0 items-center justify-center rounded-pill text-text-muted focus-ring transition-colors duration-fast hover:bg-border hover:text-text"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <input
        aria-label={`Adicionar em ${label}`}
        value={text}
        placeholder={placeholder}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onBlur={() => add(text)}
        autoComplete="off"
        className="min-w-24 flex-1 rounded-sm bg-transparent text-body focus-ring placeholder:text-text-muted"
      />
    </div>
  );
}
