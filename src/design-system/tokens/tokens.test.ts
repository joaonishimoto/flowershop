import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { REFERENCE } from "../themes/derive";

const read = (file: string) => readFileSync(path.join(import.meta.dirname, file), "utf8");

const declared = (css: string) =>
  new Set(Array.from(css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm), (match) => match[1]));
const referenced = (css: string) =>
  new Set(Array.from(css.matchAll(/var\((--[a-z0-9-]+)/g), (match) => match[1]));

const primitives = read("primitives.css");
const semantic = read("semantic.css");
const components = read("components.css");
const tailwind = read("tailwind.css");

const all = new Set([...declared(primitives), ...declared(semantic), ...declared(components)]);
/** Supplied at runtime by the store theme and by next/font. */
const external = /^--(theme|font)-/;

describe("token layers", () => {
  it("keeps each layer in its own namespace", () => {
    for (const name of declared(primitives)) expect(name).toMatch(/^--p-/);
    for (const name of declared(semantic)) expect(name).toMatch(/^--s-/);
    for (const name of declared(components)) expect(name).toMatch(/^--c-/);
  });

  it("never references a token that does not exist", () => {
    for (const css of [semantic, components, tailwind]) {
      for (const name of referenced(css)) {
        if (!external.test(name)) expect(all, name).toContain(name);
      }
    }
  });

  it("exposes only semantic tokens to Tailwind", () => {
    for (const name of referenced(tailwind)) {
      expect(name, name).toMatch(/^--(s|c)-|^--p-space-unit$/);
    }
  });

  it("keeps the contrast reference colours in sync with the primitives", () => {
    const value = (name: string) => new RegExp(`${name}:\\s*(#[0-9a-f]{6})`).exec(primitives)?.[1];
    expect(value("--p-neutral-0")).toBe(REFERENCE.lightSurface);
    expect(value("--p-neutral-900")).toBe(REFERENCE.darkSurface);
    expect(value("--p-neutral-950")).toBe(REFERENCE.darkInk);
  });
});
